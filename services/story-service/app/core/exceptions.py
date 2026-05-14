class DomainError(Exception):
    """Base error raised by the domain/service layer."""


class StoryNotFound(DomainError):
    def __init__(self) -> None:
        super().__init__("Story not found")


class NotStoryAuthor(DomainError):
    def __init__(self) -> None:
        super().__init__("User is not the author of this story")
