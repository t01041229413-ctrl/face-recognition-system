import os
import cv2
import numpy as np
import insightface
from insightface.app import FaceAnalysis
from typing import List, Dict, Optional, Tuple
import json
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class FaceService:
    def __init__(self, data_dir: str = "data"):
        self.data_dir = data_dir
        self.images_dir = os.path.join(data_dir, "images")
        self.metadata_file = os.path.join(data_dir, "metadata.json")
        
        # Ensure directories exist
        os.makedirs(self.images_dir, exist_ok=True)
        
        # Load or initialize metadata
        self.metadata = self._load_metadata()
        
        # Initialize InsightFace model
        # using 'buffalo_l' as default, typically good balance
        # providers=['CPUExecutionProvider'] force CPU to avoid CUDA errors if no GPU
        self.app = FaceAnalysis(name='buffalo_l', providers=['CPUExecutionProvider'])
        self.app.prepare(ctx_id=0, det_size=(640, 640))
        logger.info("InsightFace model loaded successfully.")

    def _load_metadata(self) -> Dict:
        if os.path.exists(self.metadata_file):
            try:
                with open(self.metadata_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except Exception as e:
                logger.error(f"Failed to load metadata: {e}")
                return {}
        return {}

    def _save_metadata(self):
        try:
            with open(self.metadata_file, 'w', encoding='utf-8') as f:
                json.dump(self.metadata, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Failed to save metadata: {e}")

    def register_user(self, name: str, images: List[np.ndarray]) -> Dict:
        """
        Register a new user with multiple images.
        Extracts embeddings and stores them.
        """
        user_id = str(len(self.metadata) + 1) # Simple ID generation
        
        embeddings_list = []
        saved_image_paths = []
        
        user_dir = os.path.join(self.images_dir, user_id)
        os.makedirs(user_dir, exist_ok=True)

        for idx, img in enumerate(images):
            # Detect faces
            faces = self.app.get(img)
            if not faces:
                logger.warning(f"No face detected in image {idx} for user {name}")
                continue
            
            # Assuming the largest face is the target
            # Sort by area (bbox width * height)
            face = sorted(faces, key=lambda x: (x.bbox[2]-x.bbox[0]) * (x.bbox[3]-x.bbox[1]), reverse=True)[0]
            
            embeddings_list.append(face.embedding.tolist())
            
            # Save image for reference
            filename = f"{idx}.jpg"
            img_path = os.path.join(user_dir, filename)
            cv2.imwrite(img_path, img)
            # Store relative path for frontend access
            saved_image_paths.append(f"images/{user_id}/{filename}")

        if not embeddings_list:
            raise ValueError("No valid faces found in provided images.")

        self.metadata[user_id] = {
            "name": name,
            "embeddings": embeddings_list,
            "image_paths": saved_image_paths,
            "created_at": "now" # TODO: usage timestamp
        }
        self._save_metadata()
        
        return {"user_id": user_id, "name": name, "face_count": len(embeddings_list)}

    def recognize_face(self, image: np.ndarray, threshold: float = 0.5) -> Optional[Dict]:
        """
        Recognize a face in the image.
        Returns the data about largest face including bbox and (optional) matched user.
        """
        faces = self.app.get(image)
        if not faces:
            return None
        
        # For simplicity, check the largest face
        target_face = sorted(faces, key=lambda x: (x.bbox[2]-x.bbox[0]) * (x.bbox[3]-x.bbox[1]), reverse=True)[0]
        target_embedding = target_face.embedding
        bbox = target_face.bbox.tolist() # [x1, y1, x2, y2]
        
        best_match = None
        max_similarity = -1.0
        
        for user_id, data in self.metadata.items():
            user_embeddings = data.get("embeddings", [])
            for emb in user_embeddings:
                emb = np.array(emb)
                sim = np.dot(target_embedding, emb) / (np.linalg.norm(target_embedding) * np.linalg.norm(emb))
                
                if sim > max_similarity:
                    max_similarity = sim
                    best_match = user_id

        result = {
            "bbox": bbox,
            "identified": False,
            "name": "Unknown",
            "similarity": 0.0
        }

        if max_similarity > threshold and best_match:
            user_info = self.metadata[best_match]
            result.update({
                "identified": True,
                "user_id": best_match,
                "name": user_info["name"],
                "similarity": float(max_similarity)
            })
        
        return result

# Singleton instance
face_service = FaceService()
