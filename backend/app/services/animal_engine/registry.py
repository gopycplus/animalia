from app.services.animal_engine.base import AnimalPlugin
from app.services.animal_engine.animals.cat import CatPlugin
from app.services.animal_engine.animals.dog import DogPlugin
from app.services.animal_engine.animals.owl import OwlPlugin


class AnimalRegistry:
    def __init__(self):
        self._plugins: dict[str, AnimalPlugin] = {}
        self._register_defaults()

    def _register_defaults(self):
        self._register(CatPlugin())
        self._register(DogPlugin())
        self._register(OwlPlugin())

    def _register(self, plugin: AnimalPlugin):
        self._plugins[plugin.profile.slug] = plugin

    def register(self, plugin: AnimalPlugin):
        self._plugins[plugin.profile.slug] = plugin

    def get(self, slug: str) -> AnimalPlugin | None:
        return self._plugins.get(slug)

    def list_profiles(self) -> list:
        return [p.profile for p in self._plugins.values()]
