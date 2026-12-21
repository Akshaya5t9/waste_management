import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import storage


class StorageTests(unittest.TestCase):
    def test_local_upload_can_be_deleted(self):
        with tempfile.TemporaryDirectory() as upload_dir:
            with patch.object(storage, "UPLOAD_DIR", upload_dir), patch.object(
                storage, "remote_storage_enabled", return_value=False
            ):
                image_url = storage.store_image("image.jpg", b"image", "image/jpeg")
                image_path = Path(upload_dir) / "image.jpg"

                self.assertEqual(image_url, "/uploads/image.jpg")
                self.assertEqual(image_path.read_bytes(), b"image")

                storage.delete_image(image_url)

                self.assertFalse(image_path.exists())

    def test_remote_upload_returns_public_image_url(self):
        with patch.object(storage, "remote_storage_enabled", return_value=True), patch.object(
            storage, "SUPABASE_URL", "https://project.supabase.co"
        ), patch.object(storage, "SUPABASE_STORAGE_BUCKET", "waste-images"), patch.object(
            storage, "_request"
        ) as request:
            image_url = storage.store_image("image.jpg", b"image", "image/jpeg")

        self.assertEqual(
            image_url,
            "https://project.supabase.co/storage/v1/object/public/waste-images/image.jpg",
        )
        request.assert_called_once_with(
            "https://project.supabase.co/storage/v1/object/waste-images/image.jpg",
            b"image",
            "POST",
            "image/jpeg",
        )

    def test_remote_delete_ignores_foreign_urls(self):
        with patch.object(storage, "remote_storage_enabled", return_value=True), patch.object(
            storage, "SUPABASE_URL", "https://project.supabase.co"
        ), patch.object(storage, "_request") as request:
            storage.delete_image("https://other.example/image.jpg")

        request.assert_not_called()


if __name__ == "__main__":
    unittest.main()
