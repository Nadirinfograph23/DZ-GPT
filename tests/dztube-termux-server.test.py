import importlib.util
import unittest
from pathlib import Path

MODULE = Path(__file__).resolve().parents[1] / "services" / "dztube-android" / "server.py"
SPEC = importlib.util.spec_from_file_location("dztube_termux_server", MODULE)
SERVER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(SERVER)


class YouTubeUrlTests(unittest.TestCase):
    def test_accepts_standard_youtube_urls(self):
        urls = [
            "https://www.youtube.com/watch?v=jNQXAC9IVRw",
            "https://youtu.be/jNQXAC9IVRw",
            "https://m.youtube.com/watch?v=jNQXAC9IVRw",
            "https://www.youtube.com/shorts/jNQXAC9IVRw",
            "https://www.youtube.com/embed/jNQXAC9IVRw",
        ]
        for url in urls:
            with self.subTest(url=url):
                self.assertEqual(SERVER.youtube_url(url), url)

    def test_rejects_unsafe_or_non_youtube_urls(self):
        urls = [
            "http://www.youtube.com/watch?v=jNQXAC9IVRw",
            "https://youtube.com.evil.example/watch?v=jNQXAC9IVRw",
            "https://evil.example/watch?v=jNQXAC9IVRw",
            "https://user:pass@youtube.com/watch?v=jNQXAC9IVRw",
            "https://youtube.com:443/watch?v=jNQXAC9IVRw",
            "https://youtube.com/watch?v=short",
        ]
        for url in urls:
            with self.subTest(url=url):
                self.assertIsNone(SERVER.youtube_url(url))

    def test_only_dzagent_origins_are_allowed(self):
        self.assertIn("https://dzagent.app", SERVER.ALLOWED_ORIGINS)
        self.assertIn("https://www.dzagent.app", SERVER.ALLOWED_ORIGINS)
        self.assertNotIn("https://evil.example", SERVER.ALLOWED_ORIGINS)


if __name__ == "__main__":
    unittest.main()
