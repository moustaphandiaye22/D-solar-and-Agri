<template>
  <div class="mx-auto max-w-6xl">
    <AdminNav />

    <header class="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div class="mb-2 flex items-center gap-2 text-slate-500">
          <ClapperboardIcon class="h-4 w-4" />
          <p class="text-[10px] font-bold uppercase tracking-[0.3em]">Console d'administration</p>
        </div>
        <h1 class="font-display text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Gestion des réalisations
        </h1>
      </div>
      <button
        type="button"
        @click="openAddModal"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-100 transition hover:bg-brand-700"
      >
        <PlusIcon class="h-4 w-4" />
        Nouvelle réalisation
      </button>
    </header>

    <section class="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
      <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-xs font-bold text-slate-400">
          {{ meta.total }} réalisation(s) enregistrée(s)
        </p>
        <div class="relative w-full sm:w-80">
          <SearchIcon class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher une réalisation..."
            class="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-brand-500"
            @input="handleSearch"
          />
        </div>
      </div>

      <div class="grid gap-6 lg:grid-cols-2">
        <article
          v-for="realisation in realisations"
          :key="realisation.id"
          class="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
        >
          <video
            :src="realisation.videoUrl"
            controls
            preload="metadata"
            class="aspect-video w-full bg-slate-950 object-cover"
          />
          <div class="p-5">
            <div class="mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 class="font-display text-lg font-extrabold text-slate-900">{{ realisation.title }}</h2>
                <span
                  class="mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider"
                  :class="realisation.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-200 text-slate-600'"
                >
                  {{ realisation.isPublished ? 'Publiée' : 'Brouillon' }}
                </span>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  @click="openEditModal(realisation)"
                  class="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-500 transition hover:bg-brand-50 hover:text-brand-600"
                  title="Modifier"
                >
                  <PencilIcon class="h-4 w-4" />
                </button>
                <button
                  type="button"
                  @click="deleteId = realisation.id"
                  class="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  title="Supprimer"
                >
                  <Trash2Icon class="h-4 w-4" />
                </button>
              </div>
            </div>
            <p class="line-clamp-4 whitespace-pre-line text-sm leading-6 text-slate-600">
              {{ realisation.description }}
            </p>
          </div>
        </article>
      </div>

      <div v-if="!loading && !realisations.length" class="py-16 text-center">
        <ClapperboardIcon class="mx-auto mb-4 h-12 w-12 text-slate-200" />
        <p class="text-sm font-medium italic text-slate-400">Aucune réalisation enregistrée.</p>
      </div>

      <div
        v-if="meta.totalPages > 1"
        class="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="text-xs font-semibold text-slate-500">
          Page {{ currentPage }} sur {{ meta.totalPages }} · {{ meta.total }} réalisation(s)
        </p>
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage <= 1 || loading"
            class="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-300 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            title="Page précédente"
          >
            <ChevronLeftIcon class="h-4 w-4" />
          </button>
          <span class="min-w-10 text-center text-sm font-black text-slate-700">{{ currentPage }}</span>
          <button
            type="button"
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage >= meta.totalPages || loading"
            class="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-brand-300 hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
            title="Page suivante"
          >
            <ChevronRightIcon class="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>

    <Transition name="fade">
      <div v-if="showModal" class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
        <div class="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl">
          <div class="mb-8 flex items-center justify-between">
            <h2 class="text-2xl font-bold text-slate-900">
              {{ isEditing ? 'Modifier la réalisation' : 'Nouvelle réalisation' }}
            </h2>
            <button type="button" @click="showModal = false" class="text-slate-400 hover:text-slate-600">
              <XIcon class="h-6 w-6" />
            </button>
          </div>

          <form class="space-y-6" @submit.prevent="handleSubmit">
            <div>
              <label class="mb-2 block text-sm font-bold text-slate-700">Titre</label>
              <input
                v-model="form.title"
                required
                type="text"
                class="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-brand-500"
                placeholder="Installation photovoltaïque à Yoff"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-slate-700">Description</label>
              <textarea
                v-model="form.description"
                required
                rows="7"
                class="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-brand-500"
              />
            </div>

            <div>
              <label class="mb-2 block text-sm font-bold text-slate-700">Vidéo</label>
              <div v-if="form.videoUrl" class="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                <video :src="form.videoUrl" controls preload="metadata" class="aspect-video w-full object-cover" />
                <div class="flex items-center justify-between gap-3 bg-white p-3">
                  <p class="truncate text-xs font-bold text-slate-500">{{ form.videoUrl }}</p>
                  <button
                    type="button"
                    @click="clearVideo"
                    class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <XIcon class="h-4 w-4" />
                  </button>
                </div>
              </div>

              <label
                v-else
                class="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 text-center transition hover:border-brand-300 hover:bg-brand-50"
                :class="{ 'cursor-not-allowed opacity-60': uploadingVideo }"
              >
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  class="hidden"
                  :disabled="uploadingVideo"
                  @change="handleVideoUpload"
                />
                <template v-if="uploadingVideo">
                  <Loader2Icon class="h-8 w-8 animate-spin text-brand-500" />
                  <p class="text-sm font-bold text-brand-600">Upload de la vidéo en cours...</p>
                </template>
                <template v-else>
                  <UploadCloudIcon class="h-8 w-8 text-slate-400" />
                  <div>
                    <p class="text-sm font-bold text-slate-700">Cliquez pour uploader une vidéo</p>
                    <p class="mt-1 text-xs text-slate-400">MP4, WebM ou MOV - max 50 Mo</p>
                  </div>
                </template>
              </label>
              <p v-if="uploadError" class="mt-2 text-xs font-bold text-rose-600">{{ uploadError }}</p>
            </div>

            <label class="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <input v-model="form.isPublished" type="checkbox" class="h-4 w-4 accent-brand-600" />
              <span class="text-sm font-bold text-slate-700">Publier sur le site</span>
            </label>

            <div class="flex justify-end gap-3 pt-2">
              <button type="button" @click="showModal = false" class="rounded-xl px-6 py-3 font-bold text-slate-500 transition hover:bg-slate-50">
                Annuler
              </button>
              <button
                type="submit"
                :disabled="submitting || uploadingVideo"
                class="rounded-xl bg-brand-600 px-8 py-3 font-bold text-white shadow-lg shadow-brand-100 transition hover:bg-brand-700 disabled:opacity-50"
              >
                {{ submitting ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <Transition name="fade">
      <div v-if="deleteId" class="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
        <div class="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
          <div class="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50">
            <TrashIcon class="h-7 w-7 text-rose-600" />
          </div>
          <h3 class="mb-2 text-center text-xl font-extrabold text-slate-900">Supprimer la réalisation</h3>
          <p class="mb-8 text-center text-sm text-slate-500">Cette action supprimera définitivement cette vidéo de la liste.</p>
          <div class="flex gap-3">
            <button type="button" @click="deleteId = null" class="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">
              Annuler
            </button>
            <button type="button" @click="handleDelete" class="flex-1 rounded-xl bg-rose-600 py-3 text-sm font-bold text-white transition hover:bg-rose-700">
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClapperboardIcon,
  Loader2Icon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
  TrashIcon,
  UploadCloudIcon,
  XIcon,
} from 'lucide-vue-next';
import AdminNav from '../../components/AdminNav.vue';
import { uploadVideo } from '../../lib/cloudinary';
import {
  createRealisation,
  deleteRealisation,
  fetchAdminRealisations,
  updateRealisation,
} from '../../services/realisations';
import { useToastStore } from '../../stores/toast';
import type { PaginationMeta, Realisation, RealisationPayload } from '../../types/models';
import { extractApiErrorMessage } from '../../utils/api';

const DEFAULT_DESCRIPTION =
  "Maison résidentielle située à Yoff Résidence équipée de 8 climatiseurs, de ventilateurs, d'un réfrigérateur, de deux congélateurs et d'un ascenseur. L'installation photovoltaïque proposée comprend une puissance de 30 kWc, associée à un système de stockage d'énergie de 60 kWh, afin d'assurer l'alimentation des équipements et l'autonomie énergétique du bâtiment";

const realisations = ref<Realisation[]>([]);
const loading = ref(false);
const searchQuery = ref('');
const currentPage = ref(1);
const PAGE_SIZE = 8;
const meta = ref<PaginationMeta>({
  total: 0,
  page: 1,
  pageSize: PAGE_SIZE,
  totalPages: 1,
});
const showModal = ref(false);
const isEditing = ref(false);
const editingId = ref<string | null>(null);
const submitting = ref(false);
const uploadingVideo = ref(false);
const uploadError = ref('');
const deleteId = ref<string | null>(null);
const toast = useToastStore();
let searchTimeout: ReturnType<typeof setTimeout> | undefined;

const form = reactive<RealisationPayload>({
  title: 'Installation photovoltaïque à Yoff',
  description: DEFAULT_DESCRIPTION,
  videoUrl: '',
  isPublished: true,
});

const loadData = async () => {
  loading.value = true;
  try {
    const search = searchQuery.value.trim();
    const response = await fetchAdminRealisations({
      page: currentPage.value,
      limit: PAGE_SIZE,
      search: search || undefined,
    });
    realisations.value = response.data;
    meta.value = response.meta;
  } catch (error) {
    toast.error(extractApiErrorMessage(error, 'Impossible de charger les réalisations.'));
  } finally {
    loading.value = false;
  }
};

const goToPage = (page: number) => {
  if (page < 1 || page > meta.value.totalPages) return;
  currentPage.value = page;
  void loadData();
};

const handleSearch = () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout);
  }
  searchTimeout = setTimeout(() => {
    currentPage.value = 1;
    void loadData();
  }, 300);
};

const resetForm = () => {
  Object.assign(form, {
    title: 'Installation photovoltaïque à Yoff',
    description: DEFAULT_DESCRIPTION,
    videoUrl: '',
    publicId: undefined,
    isPublished: true,
  });
  uploadError.value = '';
};

const clearVideo = () => {
  form.videoUrl = '';
  form.publicId = undefined;
};

const openAddModal = () => {
  isEditing.value = false;
  editingId.value = null;
  resetForm();
  showModal.value = true;
};

const openEditModal = (realisation: Realisation) => {
  isEditing.value = true;
  editingId.value = realisation.id;
  Object.assign(form, {
    title: realisation.title,
    description: realisation.description,
    videoUrl: realisation.videoUrl,
    publicId: realisation.publicId ?? undefined,
    isPublished: realisation.isPublished,
  });
  uploadError.value = '';
  showModal.value = true;
};

const handleVideoUpload = async (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (file.size > 50 * 1024 * 1024) {
    uploadError.value = 'La vidéo ne doit pas dépasser 50 Mo.';
    input.value = '';
    return;
  }

  uploadingVideo.value = true;
  uploadError.value = '';
  try {
    const upload = await uploadVideo(file);
    form.videoUrl = upload.url;
    form.publicId = upload.publicId ?? undefined;
    toast.success('Vidéo téléchargée avec succès.');
  } catch (error) {
    uploadError.value = extractApiErrorMessage(error, "Erreur lors de l'upload de la vidéo.");
    toast.error(uploadError.value);
  } finally {
    uploadingVideo.value = false;
    input.value = '';
  }
};

const handleSubmit = async () => {
  if (!form.videoUrl.trim()) {
    toast.error('Veuillez uploader une vidéo.');
    return;
  }

  submitting.value = true;
  try {
    if (isEditing.value && editingId.value) {
      await updateRealisation(editingId.value, form);
      toast.success('Réalisation mise à jour.');
    } else {
      await createRealisation(form);
      currentPage.value = 1;
      toast.success('Réalisation créée.');
    }
    showModal.value = false;
    await loadData();
  } catch (error) {
    toast.error(extractApiErrorMessage(error, 'Impossible d enregistrer la realisation.'));
  } finally {
    submitting.value = false;
  }
};

const handleDelete = async () => {
  if (!deleteId.value) return;
  try {
    await deleteRealisation(deleteId.value);
    toast.success('Réalisation supprimée.');
    await loadData();
    if (!realisations.value.length && currentPage.value > 1) {
      currentPage.value -= 1;
      await loadData();
    }
  } catch (error) {
    toast.error(extractApiErrorMessage(error, 'Impossible de supprimer la réalisation.'));
  } finally {
    deleteId.value = null;
  }
};

onMounted(loadData);
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
