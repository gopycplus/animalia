from sqlalchemy.exc import ProgrammingError

from app.core.database import engine, Base, async_session_factory
from app.models.animal import Animal
from app.services.animal_engine.registry import AnimalRegistry
from sqlalchemy import select


async def ensure_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    registry = AnimalRegistry()
    async with async_session_factory() as session:
        for profile in registry.list_profiles():
            stmt = select(Animal).where(Animal.slug == profile.slug)
            result = await session.execute(stmt)
            if result.scalar_one_or_none() is None:
                animal = Animal(
                    slug=profile.slug,
                    name=profile.name,
                    personality=profile.personality,
                    system_prompt_modifier=profile.system_prompt_modifier,
                    behavior_rules="\n".join(profile.behavior_rules),
                )
                session.add(animal)
        await session.commit()
