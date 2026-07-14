from fastapi import APIRouter, Depends

from app.core.dependencies import get_animal_registry
from app.schemas.animal import AnimalResponse
from app.services.animal_engine.registry import AnimalRegistry

router = APIRouter(prefix="/animals", tags=["animals"])


@router.get("", response_model=list[AnimalResponse])
async def list_animals(
    registry: AnimalRegistry = Depends(get_animal_registry),
):
    profiles = registry.list_profiles()
    return [
        AnimalResponse(
            slug=p.slug,
            name=p.name,
            personality=p.personality,
            description=p.description,
        )
        for p in profiles
    ]
