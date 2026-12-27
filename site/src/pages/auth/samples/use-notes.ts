import { ApiModule, BaseRepository, useEntity } from "@verstat/api-client";
import { type PersonalOwner, personalPlace } from "@verstat/auth/client";
import { noteModel } from "./note-model";

class NotesRepository extends BaseRepository<typeof noteModel, PersonalOwner> {}

const notesRepository = new NotesRepository(new ApiModule(noteModel, personalPlace));

export const useNotes = () => useEntity(notesRepository);
