import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  CUSTOM_TAGS: '@vox_gallery_custom_tags',
  PHOTO_TAGS: '@vox_gallery_photo_tags',
  FOLDER_TAGS: '@vox_gallery_folder_tags',
};

const defaultTags = [
  'Aniversário Dany',
  'Campos do Jordão',
  'Família',
  'Viagem',
  'Natureza',
  'Praia',
  'Amigos',
  'Trabalho',
];

type TagMap = Record<string, string[]>;

type TagData = {
  catalog: string[];
  photos: TagMap;
  folders: TagMap;
};

let pendingWrite: Promise<unknown> = Promise.resolve();

async function readTagData(): Promise<TagData> {
  const [[, catalog], [, photos], [, folders]] = await AsyncStorage.multiGet([
    KEYS.CUSTOM_TAGS,
    KEYS.PHOTO_TAGS,
    KEYS.FOLDER_TAGS,
  ]);
  return {
    catalog: catalog === null ? [...defaultTags] : JSON.parse(catalog),
    photos: photos === null ? {} : JSON.parse(photos),
    folders: folders === null ? {} : JSON.parse(folders),
  };
}

export async function getTagData(): Promise<TagData> {
  await pendingWrite.catch(() => undefined);
  return readTagData();
}

export function updateTagData(change: (data: TagData) => void): Promise<TagData> {
  const updated = pendingWrite.catch(() => undefined).then(async () => {
    const data = await readTagData();
    change(data);
    await AsyncStorage.multiSet([
      [KEYS.CUSTOM_TAGS, JSON.stringify(data.catalog)],
      [KEYS.PHOTO_TAGS, JSON.stringify(data.photos)],
      [KEYS.FOLDER_TAGS, JSON.stringify(data.folders)],
    ]);
    return data;
  });
  pendingWrite = updated;
  return updated;
}
