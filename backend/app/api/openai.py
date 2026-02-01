from fastapi import APIRouter, Request, HTTPException
import time
import logging

from ..schemas.openai import (
    OpenAIImageGenerationRequest,
    OpenAIImageResponse,
    OpenAIImageData,
    OpenAIModelsResponse,
    OpenAIModel,
)
from ..core import generator, settings

logger = logging.getLogger(__name__)

openai_router = APIRouter()


@openai_router.get("/models", response_model=OpenAIModelsResponse)
async def list_models():
    """OpenAI-compatible models list."""
    models = [
        OpenAIModel(id="turbo"),
        OpenAIModel(id="base"),
        OpenAIModel(id="edit"),
    ]
    return OpenAIModelsResponse(data=models)


@openai_router.post("/images/generations", response_model=OpenAIImageResponse)
async def generate_image(request: Request, body: OpenAIImageGenerationRequest):
    """OpenAI-compatible image generation endpoint."""
    try:
        if not generator.is_loaded:
            raise HTTPException(
                status_code=503,
                detail="Model is still loading. Please try again later.",
            )

        # Parse size (OpenAI uses "1024x1024" format)
        width, height = settings.default_width, settings.default_height
        if body.size:
            try:
                parts = body.size.split("x")
                if len(parts) == 2:
                    width, height = int(parts[0]), int(parts[1])
            except ValueError:
                logger.warning(f"Invalid size format: {body.size}, using defaults")

        # Map model to num_inference_steps if needed
        num_inference_steps = settings.default_steps
        if body.model == "turbo":
            num_inference_steps = 8
        elif body.model in ["base", "edit"]:
            num_inference_steps = 20

        # Generate the image
        # Note: We only generate 1 image even if n > 1 for now,
        # as the underlying generator doesn't easily support batching yet
        # and this is meant for simple integration.
        result = generator.generate(
            prompt=body.prompt,
            width=width,
            height=height,
            num_inference_steps=num_inference_steps,
        )

        data = []
        if body.response_format == "b64_json":
            # Extract base64 without the prefix
            b64_data = result["image_base64"]
            if "," in b64_data:
                b64_data = b64_data.split(",")[1]
            data.append(OpenAIImageData(b64_json=b64_data))
        else:
            # Construct full URL
            # We use request.base_url to get the external-facing URL
            base_url = str(request.base_url).rstrip("/")
            image_url = f"{base_url}/images/{result['image_id']}.png"
            data.append(OpenAIImageData(url=image_url))

        return OpenAIImageResponse(
            created=int(time.time()),
            data=data,
        )

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Error in OpenAI-compatible generation")
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}",
        )
