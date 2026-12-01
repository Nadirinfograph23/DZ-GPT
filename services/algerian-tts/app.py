import io, os, re, threading
from typing import Literal
import numpy as np
import soundfile as sf
import torch
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import Response
from huggingface_hub import hf_hub_download
from kokoro import KModel, KPipeline
from pydantic import BaseModel, Field

MODEL_ID="algerian-nlp/EL-HARRACHI-Lite"
SAMPLE_RATE=24000
DEVICE="cuda" if torch.cuda.is_available() else "cpu"
MODEL=PIPELINE=RAWI_VOICE=None
INFERENCE_LOCK=threading.Lock()
app=FastAPI(title="DZ Agent Algerian TTS",version="1.0.0")
FRENCH_LOANS={"c'est bon":"seː boːn","en retard":"an rotaːr","d'accord":"daːkoːr","rendez-vous":"raːndeːvuː","le médecin":"lu meːdsaːn","la voiture":"la vwaːtiːr","permis":"biːrmiː","bureau":"biːruː","express":"ikspriːs","wifi":"wiːfiː"}
AR_TO_IPA=[("گ","ɡ"),("ڤ","v"),("پ","p"),("ع","ʕ"),("ح","ħ"),("خ","x"),("ش","ʃ"),("ج","ʒ")]

def darja_to_ipa(text:str)->str:
    for source,target in FRENCH_LOANS.items(): text=re.sub(re.escape(source),target,text,flags=re.IGNORECASE)
    for source,target in AR_TO_IPA: text=text.replace(source,target)
    return text

@app.on_event("startup")
def load_model():
    global MODEL,PIPELINE,RAWI_VOICE
    config=hf_hub_download(MODEL_ID,"config.json")
    checkpoint=hf_hub_download(MODEL_ID,"kokoro_arabic.pth")
    voice_path=hf_hub_download(MODEL_ID,"voices/rawi.pt")
    MODEL=KModel(config=config,model=checkpoint).to(DEVICE).eval()
    MODEL.vocab["ʕ"]=7
    MODEL.vocab["ħ"]=8
    RAWI_VOICE=torch.load(voice_path,map_location=DEVICE,weights_only=True)
    PIPELINE=KPipeline(lang_code="a",model=MODEL)

class TTSRequest(BaseModel):
    text:str=Field(min_length=1,max_length=8000)
    speaker:Literal["rawi"]="rawi"

def authorize(authorization:str|None):
    token=os.getenv("TTS_API_TOKEN","").strip()
    if token and authorization!=f"Bearer {token}": raise HTTPException(status_code=401,detail="Unauthorized")

@app.get("/health")
def health():
    return {"ok":True,"model":MODEL_ID,"speaker":"rawi","loaded":PIPELINE is not None,"device":DEVICE}

@app.post("/tts")
def synthesize(payload:TTSRequest,authorization:str|None=Header(default=None)):
    authorize(authorization)
    if PIPELINE is None or RAWI_VOICE is None: raise HTTPException(status_code=503,detail="TTS model is still loading")
    text=payload.text.strip()
    if not text: raise HTTPException(status_code=400,detail="text is required")
    try:
        with INFERENCE_LOCK,torch.inference_mode():
            chunks=[]
            for _graphemes,_phonemes,audio in PIPELINE(darja_to_ipa(text),voice=RAWI_VOICE,speed=0.88,split_pattern=r"\n+"):
                array=np.asarray(audio,dtype=np.float32).reshape(-1)
                if array.size: chunks.append(array)
            if not chunks: raise RuntimeError("Model returned no audio")
            silence=np.zeros(int(SAMPLE_RATE*0.12),dtype=np.float32)
            joined=chunks[0]
            for chunk in chunks[1:]: joined=np.concatenate((joined,silence,chunk))
        output=io.BytesIO()
        sf.write(output,joined,SAMPLE_RATE,format="WAV",subtype="PCM_16")
        return Response(content=output.getvalue(),media_type="audio/wav",headers={"Cache-Control":"no-store","X-TTS-Model":MODEL_ID,"X-TTS-Speaker":"rawi"})
    except HTTPException: raise
    except Exception as exc:
        print(f"[TTS] synthesis failed: {type(exc).__name__}: {exc}",flush=True)
        raise HTTPException(status_code=502,detail="Synthesis failed")
