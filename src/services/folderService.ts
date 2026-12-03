import * as MediaLibrary from 'expo-media-library/legacy';
import { api } from './api';
import { getTagData, updateTagData } from './storageService';

export interface Photo {
  id: string;
  title: string;
  uri: string;
  tags: string[];
  date: string;
  location?: string;
}

export interface Folder {
  id: string;
  name: string;
  photoCount: number;
  tags: string[];
  isNativeAlbum?: boolean;
}

const sampleFolders: (Folder & { photos: Photo[] })[] = [
  {
    id: 'campos-2025',
    name: 'Viagem Campos do Jordão',
    photoCount: 4,
    tags: ['Campos do Jordão', 'Viagem', 'Frio'],
    photos: [
      {
        id: 'cj-1',
        title: 'Vila Capivari',
        uri: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=600',
        tags: ['Campos do Jordão', 'Viagem', 'Dany'],
        date: '18/10/2025',
        location: 'Campos do Jordão, SP',
      },
      {
        id: 'cj-2',
        title: 'Pico do Itapeva',
        uri: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600',
        tags: ['Campos do Jordão', 'Natureza'],
        date: '18/10/2025',
        location: 'Campos do Jordão, SP',
      },
      {
        id: 'cj-3',
        title: 'Passeio de Bondinho',
        uri: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600',
        tags: ['Bondinho', 'Campos do Jordão', 'Família'],
        date: '19/10/2025',
        location: 'Campos do Jordão, SP',
      },
      {
        id: 'cj-4',
        title: 'Café da Montanha',
        uri: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600',
        tags: ['Campos do Jordão', 'Café'],
        date: '19/10/2025',
        location: 'Campos do Jordão, SP',
      },
    ],
  },
  {
    id: 'aniver-dany',
    name: 'Aniversário Dany',
    photoCount: 3,
    tags: ['Aniversário Dany', 'Família', 'Festa'],
    photos: [
      {
        id: 'ad-1',
        title: 'Bolo e Parabéns',
        uri: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?w=600',
        tags: ['Aniversário Dany', 'Dany', 'Festa'],
        date: '25/08/2026',
        location: 'João Pessoa, PB',
      },
      {
        id: 'ad-2',
        title: 'Foto em Família',
        uri: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=600',
        tags: ['Aniversário Dany', 'Família', 'Alvino', 'Dany'],
        date: '25/08/2026',
        location: 'João Pessoa, PB',
      },
      {
        id: 'ad-3',
        title: 'Mesa de Doces',
        uri: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600',
        tags: ['Aniversário Dany', 'Doces'],
        date: '25/08/2026',
        location: 'João Pessoa, PB',
      },
    ],
  },
];

const recentFolderId = 'device-main-camera';
const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

export async function requestGalleryPermission(): Promise<boolean> {
  try {
    const current = await MediaLibrary.getPermissionsAsync(false, ['photo']);
    if (current.granted) return true;
    const requested = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
    return requested.granted;
  } catch {
    return false;
  }
}

async function loadNativePhotos(location: string, album?: string): Promise<Photo[]> {
  const photos: Photo[] = [];
  let after: string | undefined;

  for (;;) {
    const page = await MediaLibrary.getAssetsAsync({
      album,
      after,
      mediaType: 'photo',
      first: 100,
      sortBy: [['creationTime', false]],
    });

    for (const asset of page.assets) {
      photos.push({
        id: asset.id,
        title: asset.filename || `Foto #${photos.length + 1}`,
        uri: asset.uri,
        tags: [],
        date: dateFormatter.format(asset.creationTime || Date.now()),
        location,
      });
    }

    if (!page.hasNextPage || !page.endCursor || page.endCursor === after) return photos;
    after = page.endCursor;
  }
}

function withStoredTags(photos: Photo[], stored: Record<string, string[]>): Photo[] {
  return photos.map((photo) => ({ ...photo, tags: stored[photo.id] ?? photo.tags }));
}

export async function getFolders(simulateError = false): Promise<Folder[]> {
  if (simulateError) {
    await new Promise((resolve) => setTimeout(resolve, 800));
    throw new Error('Falha ao conectar com o serviço de mídia.');
  }

  await api.get('/posts/1').catch(() => undefined);
  return getMediaFolders();
}

export async function getMediaFolders(): Promise<Folder[]> {
  const { folders } = await getTagData();
  const realFolders: Folder[] = [];

  if (await requestGalleryPermission()) {
    try {
      const recent = await MediaLibrary.getAssetsAsync({ mediaType: 'photo', first: 1 });
      if (recent.totalCount > 0) {
        realFolders.push({
          id: recentFolderId,
          name: 'Galeria do Aparelho (Recentes)',
          photoCount: recent.totalCount,
          tags: folders[recentFolderId] ?? [],
          isNativeAlbum: true,
        });
      }

      const albums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
      for (const album of albums) {
        if (album.assetCount > 0) {
          realFolders.push({
            id: album.id,
            name: album.title,
            photoCount: album.assetCount,
            tags: folders[album.id] ?? [],
            isNativeAlbum: true,
          });
        }
      }
    } catch {}
  }

  return [
    ...realFolders,
    ...sampleFolders.map(({ id, name, photoCount, tags }) => ({
      id,
      name,
      photoCount,
      tags: folders[id] ?? tags,
    })),
  ];
}

export async function getFolderPhotos(folderId: string, folderName: string): Promise<Photo[]> {
  const { photos: stored } = await getTagData();
  const sample = sampleFolders.find((folder) => folder.id === folderId);
  if (sample) return withStoredTags(sample.photos, stored);
  if (!(await requestGalleryPermission())) return [];

  const isRecent = folderId === recentFolderId;
  const photos = await loadNativePhotos(isRecent ? 'Câmera / Galeria' : folderName, isRecent ? undefined : folderId);
  return withStoredTags(photos, stored);
}

export async function getAllPhotos(): Promise<Photo[]> {
  const { photos: stored } = await getTagData();
  const nativePhotos = (await requestGalleryPermission()) ? await loadNativePhotos('Câmera / Galeria') : [];
  const allPhotos = [...nativePhotos, ...sampleFolders.flatMap((folder) => folder.photos)];
  return withStoredTags([...new Map(allPhotos.map((photo) => [photo.id, photo])).values()], stored);
}

export function filterPhotosByTags(photos: Photo[], tags: string[], withoutTags = false): Photo[] {
  if (withoutTags) return photos.filter((photo) => photo.tags.length === 0);
  return tags.length ? photos.filter((photo) => tags.some((tag) => photo.tags.includes(tag))) : photos;
}

export async function getCatalogTags(): Promise<string[]> {
  return (await getTagData()).catalog;
}

export async function getSuggestedTags(): Promise<string[]> {
  const { catalog, recent } = await getTagData();
  const available = new Set(catalog);
  return [...new Set([...recent.filter((tag) => available.has(tag)), ...catalog])];
}

export async function createCatalogTag(name: string): Promise<string[]> {
  const { catalog } = await updateTagData((data) => {
    if (data.catalog.includes(name)) throw new Error('Já existe uma tag com esse nome.');
    data.catalog.push(name);
  });
  return catalog;
}

export async function deleteCatalogTag(name: string): Promise<string[]> {
  const { catalog } = await updateTagData((data) => {
    data.catalog = data.catalog.filter((tag) => tag !== name);
    data.recent = data.recent.filter((tag) => tag !== name);
  });
  return catalog;
}

export async function renameCatalogTag(current: string, name: string): Promise<string[]> {
  if (current === name) return getCatalogTags();
  const { catalog } = await updateTagData((data) => {
    if (!data.catalog.includes(current)) throw new Error('Esta tag não está mais no catálogo.');
    if (data.catalog.includes(name)) throw new Error('Já existe uma tag com esse nome.');
    data.catalog = data.catalog.map((tag) => tag === current ? name : tag);

    const rename = (tags: string[]) => [...new Set(tags.map((tag) => tag === current ? name : tag))];
    data.recent = rename(data.recent);
    for (const folder of sampleFolders) {
      data.folders[folder.id] ??= folder.tags;
      for (const photo of folder.photos) data.photos[photo.id] ??= photo.tags;
    }

    for (const id of Object.keys(data.photos)) data.photos[id] = rename(data.photos[id]);
    for (const id of Object.keys(data.folders)) data.folders[id] = rename(data.folders[id]);
  });
  return catalog;
}

export async function changePhotoTags(
  photos: Photo[],
  additions: string[],
  removals: string[] = [],
): Promise<Record<string, string[]>> {
  const { photos: updated } = await updateTagData((data) => {
    for (const photo of photos) {
      const previous = data.photos[photo.id] ?? photo.tags;
      data.photos[photo.id] = [...new Set([...previous.filter((tag) => !removals.includes(tag)), ...additions])];
    }
    data.catalog = [...new Set([...data.catalog, ...additions])];
    if (photos.length && additions.length) {
      data.recent = [...new Set([...additions].reverse().concat(data.recent))].slice(0, 30);
    }
  });
  return updated;
}

export async function addTagToFolder(folder: Folder, tag: string, folderPhotos?: Photo[]): Promise<number> {
  const photos = folderPhotos ?? await getFolderPhotos(folder.id, folder.name);
  if (photos.length === 0) return 0;

  await updateTagData((data) => {
    data.folders[folder.id] = [...new Set([...(data.folders[folder.id] ?? folder.tags), tag])];
    for (const photo of photos) {
      data.photos[photo.id] = [...new Set([...(data.photos[photo.id] ?? photo.tags), tag])];
    }
    data.catalog = [...new Set([...data.catalog, tag])];
    data.recent = [tag, ...data.recent.filter((name) => name !== tag)].slice(0, 30);
  });
  return photos.length;
}
