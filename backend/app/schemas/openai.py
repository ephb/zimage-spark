from pydantic import BaseModel, Field
from typing import Optional, List, Union


class OpenAIImageGenerationRequest(BaseModel):
    prompt: str
    model: Optional[str] = "turbo"
    n: Optional[int] = 1
    size: Optional[str] = "1024x1024"
    response_format: Optional[str] = "url"  # "url" or "b64_json"
    user: Optional[str] = None


class OpenAIImageData(BaseModel):
    url: Optional[str] = None
    b64_json: Optional[str] = None
    revised_prompt: Optional[str] = None


class OpenAIImageResponse(BaseModel):
    created: int
    data: List[OpenAIImageData]


class OpenAIModel(BaseModel):
    id: str
    object: str = "model"
    created: int = 1710000000
    owned_by: str = "z-image"


class OpenAIModelsResponse(BaseModel):
    object: str = "list"
    data: List[OpenAIModel]
