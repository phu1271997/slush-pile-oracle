# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *

class Contract(gl.Contract):
    counter: u256
    notes: TreeMap[str, str]
    log: DynArray[str]

    def __init__(self):
        self.counter = u256(0)

    @gl.public.write
    def increment(self) -> u256:
        self.counter = self.counter + u256(1)
        return self.counter

    @gl.public.write
    def set_note(self, key: str, value: str):
        self.notes[key] = value

    @gl.public.view
    def get_note(self, key: str) -> str:
        return self.notes.get_or_default(key, "")

    @gl.public.view
    def get_counter(self) -> u256:
        return self.counter
