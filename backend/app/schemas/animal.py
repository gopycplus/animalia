from pydantic import BaseModel


class AnimalResponse(BaseModel):
    slug: str
    name: str
    personality: str
    description: str

    class Config:
        from_attributes = True
