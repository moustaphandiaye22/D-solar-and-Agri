<template>
  <div class="mx-auto max-w-6xl">
    <!-- Back Button -->
    <div class="mb-6">
      <button @click="router.back()" class="inline-flex items-center gap-2 text-sm font-bold text-slate-500 transition hover:text-brand-600">
        <ArrowLeftIcon class="h-4 w-4" />
        Retour au catalogue
      </button>
    </div>

    <!-- Product Detail -->
    <div class="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <!-- Image -->
      <div class="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <img
          :src="product.image || 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600'"
          :alt="product.name"
          class="h-[400px] sm:h-[500px] w-full object-cover transition duration-500 hover:scale-105"
          @error="(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600' }"
        />
      </div>

      <div class="flex flex-col">
        <div class="mb-6 space-y-4">
          <div class="flex items-center gap-3 flex-wrap">
            <span class="inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 uppercase tracking-wider">
              <component :is="categoryIcon" class="h-3.5 w-3.5" />
              {{ product.category }}
            </span>
            <!-- Stock badge -->
            <span v-if="product.stock > 0"
              class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <span class="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              En stock ({{ product.stock }})
            </span>
            <span v-else class="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700">
              Rupture de stock
            </span>
          </div>

          <h1 class="font-display text-3xl sm:text-4xl font-extrabold text-slate-900">{{ product.name }}</h1>
          
          <!-- Rating summary -->
          <div class="flex items-center gap-2" v-if="reviews.length">
            <div class="flex text-amber-400">
              <StarIcon v-for="i in 5" :key="i" class="h-4 w-4" :class="i <= avgRating ? 'fill-current text-amber-400' : 'text-slate-200'" />
            </div>
            <span class="text-sm font-bold text-slate-700">{{ avgRating.toFixed(1) }}</span>
            <span class="text-xs text-slate-400 font-medium">({{ reviews.length }} avis)</span>
          </div>

          <p class="text-base leading-relaxed text-slate-500">
            {{ product.description || 'Solution solaire haute technologie optimisée pour les climats africains. Ce produit offre une efficacité énergétique maximale.' }}
          </p>
        </div>

        <div class="mb-8 grid gap-4 sm:grid-cols-3">
          <div class="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center transition hover:bg-white hover:shadow-md">
            <BanknoteIcon class="mx-auto h-5 w-5 text-slate-400 mb-2" />
            <p class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              {{ isKit ? 'Devis' : 'Prix' }}
            </p>
            <template v-if="!isKit">
              <p class="mt-1 text-xl font-extrabold text-slate-900">{{ formatPrice(product.price) }}</p>
              <p class="text-[10px] font-bold text-slate-500">FCFA</p>
            </template>
            <p v-else class="mt-2 text-xs font-bold leading-snug text-slate-700">
              Prix variable selon le besoin, l'installation et le secteur
            </p>
          </div>
          <div class="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center transition hover:bg-white hover:shadow-md">
            <ZapIcon class="mx-auto h-5 w-5 text-slate-400 mb-2" />
            <p class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Puissance</p>
            <p class="mt-1 text-xl font-extrabold text-slate-900">{{ product.wattage }}</p>
            <p class="text-[10px] font-bold text-slate-500">Watts</p>
          </div>
          <div class="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-center transition hover:bg-white hover:shadow-md">
            <ShieldCheckIcon class="mx-auto h-5 w-5 text-slate-400 mb-2" />
            <p class="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Garantie</p>
            <p class="mt-1 text-xl font-extrabold text-slate-900">2 ans</p>
            <p class="text-[10px] font-bold text-emerald-600">Incluse</p>
          </div>
        </div>

        <div class="mb-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div class="flex items-center gap-2">
             <InfoIcon class="h-4 w-4 text-brand-600" />
             <h2 class="text-sm font-bold text-slate-900">Points clés</h2>
          </div>
          <ul class="grid gap-x-6 gap-y-3 sm:grid-cols-2 text-xs font-medium text-slate-600">
            <li class="flex items-center gap-2"><CheckIcon class="h-3.5 w-3.5 text-emerald-500" />Rendement élevé > 20%</li>
            <li class="flex items-center gap-2"><CheckIcon class="h-3.5 w-3.5 text-emerald-500" />Résistant à la chaleur</li>
            <li class="flex items-center gap-2"><CheckIcon class="h-3.5 w-3.5 text-emerald-500" />Support technique Sénégal</li>
            <li class="flex items-center gap-2"><CheckIcon class="h-3.5 w-3.5 text-emerald-500" />Installation rapide</li>
          </ul>
        </div>

        <div v-if="!isKit" class="mt-auto flex gap-4">
          <button
            class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-4 text-sm font-bold text-white transition hover:bg-brand-700 shadow-lg shadow-brand-100 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="addToCart"
            :disabled="product.stock === 0"
          >
            <ShoppingCartIcon class="h-5 w-5" />
            {{ product.stock > 0 ? 'Ajouter au panier' : 'Rupture de stock' }}
          </button>
          <button
            @click="toggleFavorite"
            :class="isFav ? 'bg-rose-50 border-rose-200 text-rose-500' : 'border-slate-200 bg-white text-slate-400 hover:text-rose-500 hover:border-rose-200'"
            class="flex h-14 w-14 items-center justify-center rounded-2xl border-2 transition active:scale-95"
          >
            <HeartIcon class="h-6 w-6" :class="isFav ? 'fill-current text-rose-500' : ''" />
          </button>
        </div>
        <div v-else class="mt-auto space-y-4">
          <div class="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold leading-relaxed text-amber-900">
            Les kits solaires sont configurés sur mesure. Demandez un devis pour adapter le prix à votre besoin, au secteur et aux contraintes d'installation.
          </div>
          <div class="flex flex-col gap-3 sm:flex-row">
            <a
              :href="whatsAppQuoteUrl"
              target="_blank"
              rel="noopener"
              class="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-100 transition hover:bg-emerald-700 active:scale-95"
            >
              <MessageCircleIcon class="h-5 w-5" />
              Demander un devis WhatsApp
            </a>
            <a
              :href="mailQuoteUrl"
              target="_blank"
              rel="noopener"
              class="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-bold text-slate-700 transition hover:border-brand-200 hover:text-brand-700 active:scale-95"
            >
              <MailIcon class="h-5 w-5" />
              Demander un devis par mail
            </a>
            <button
              @click="toggleFavorite"
              :class="isFav ? 'bg-rose-50 border-rose-200 text-rose-500' : 'border-slate-200 bg-white text-slate-400 hover:text-rose-500 hover:border-rose-200'"
              class="flex h-14 items-center justify-center rounded-2xl border-2 px-5 transition active:scale-95"
            >
              <HeartIcon class="h-6 w-6" :class="isFav ? 'fill-current text-rose-500' : ''" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- PDF Documentation Section -->
    <section class="mt-10 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <div class="mb-5 flex items-center justify-between flex-wrap gap-4">
        <div class="flex items-center gap-3">
          <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <FileTextIcon class="h-5 w-5 text-brand-600" />
          </div>
          <div>
            <h2 class="font-display text-xl font-extrabold text-slate-900">Documentation technique</h2>
            <p class="text-xs text-slate-400 mt-0.5">{{ product.name }} — fiche technique complète</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <a
            :href="documentationUrl"
            target="_blank"
            class="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
          >
            <FileTextIcon class="h-4 w-4" />
            Ouvrir le PDF
          </a>
          <a
            :href="documentationUrl"
            download
            target="_blank"
            class="inline-flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100"
          >
            <DownloadIcon class="h-4 w-4" />
            Télécharger
          </a>
        </div>
      </div>
      <div class="overflow-hidden rounded-2xl border border-slate-100">
        <img
          v-if="showPdfPreviewImage"
          :src="pdfPreviewUrl"
          :alt="'Aperçu de la fiche technique ' + product.name"
          class="hidden md:block h-[600px] w-full object-contain bg-slate-50"
          loading="lazy"
          @error="pdfPreviewFailed = true"
        />
        <iframe
          v-else-if="showPdfIframe"
          :src="documentationUrl"
          class="hidden md:block h-[600px] w-full"
          :title="'Documentation technique ' + product.name"
        ></iframe>
        <div v-else class="hidden md:flex flex-col items-center justify-center gap-3 bg-slate-50 px-8 py-20 text-center">
          <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-200">
            <FileTextIcon class="h-8 w-8 text-brand-600" />
          </div>
          <h3 class="text-lg font-bold text-slate-900">Aperçu indisponible</h3>
          <p class="max-w-md text-sm text-slate-500">
            Ouvrez ou téléchargez la fiche technique pour consulter le document complet.
          </p>
        </div>

        <div class="md:hidden flex flex-col items-center justify-center bg-slate-50 py-12 px-6 text-center">
          <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-200">
            <FileTextIcon class="h-8 w-8 text-brand-600" />
          </div>
          <h3 class="text-lg font-bold text-slate-900 mb-2">Fiche technique disponible</h3>
          <p class="text-sm text-slate-500 mb-8 max-w-xs">
            Pour une meilleure expérience sur mobile, vous pouvez ouvrir ou télécharger le document complet.
          </p>
          <div class="flex flex-col w-full gap-3">
            <a
              :href="documentationUrl"
              target="_blank"
              class="flex items-center justify-center gap-2 rounded-xl bg-brand-600 py-4 text-sm font-bold text-white shadow-lg shadow-brand-100 active:scale-95"
            >
              <FileTextIcon class="h-4 w-4" />
              Ouvrir le PDF
            </a>
            <a
              :href="documentationUrl"
              download
              class="flex items-center justify-center gap-2 rounded-xl bg-white border border-slate-200 py-4 text-sm font-bold text-slate-700 active:scale-95"
            >
              <DownloadIcon class="h-4 w-4" />
              Télécharger
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Reviews Section -->
    <section class="mt-16 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
      <div class="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h2 class="font-display text-2xl font-extrabold text-slate-900">Avis clients</h2>
          <p class="text-sm text-slate-400 mt-1">{{ reviews.length }} avis vérifiés</p>
        </div>
        <div v-if="reviews.length" class="flex items-center gap-1.5 text-amber-400">
          <StarIcon v-for="i in 5" :key="i" class="h-5 w-5" :class="i <= Math.round(avgRating) ? 'fill-current' : 'text-slate-200'" />
          <span class="ml-1 text-lg font-black text-slate-900">{{ avgRating.toFixed(1) }}</span>
        </div>
      </div>

      <!-- Review Cards -->
      <div v-if="reviews.length" class="grid gap-5 md:grid-cols-2 mb-10">
        <div v-for="review in reviews" :key="review.id"
          class="rounded-2xl border border-slate-100 bg-slate-50 p-6 transition hover:bg-white hover:shadow-md">
          <div class="mb-4 flex items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <div class="h-10 w-10 flex items-center justify-center rounded-full bg-brand-100 text-brand-700 font-black text-sm shrink-0">
                {{ (review.author?.firstName ?? 'C').charAt(0) }}
              </div>
              <div>
                <p class="text-sm font-bold text-slate-900">{{ review.author?.firstName ?? 'Client vérifié' }}</p>
                <div class="flex text-amber-400 mt-0.5">
                  <StarIcon v-for="i in 5" :key="i" class="h-3 w-3" :class="i <= (review.rating ?? 5) ? 'fill-current' : 'text-slate-200'" />
                </div>
              </div>
            </div>
            <span class="text-[10px] text-slate-400 font-medium shrink-0">{{ formatDate(review.createdAt) }}</span>
          </div>
          <p class="text-sm leading-relaxed text-slate-600 italic">"{{ review.comment }}"</p>
        </div>
      </div>

      <div v-else class="py-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200 mb-10">
        <StarIcon class="h-10 w-10 text-slate-200 mx-auto mb-3" />
        <p class="font-bold text-slate-500">Aucun avis pour ce produit.</p>
        <p class="text-xs text-slate-400 mt-1">Soyez le premier à partager votre expérience !</p>
      </div>

      <!-- Leave a Review Form (only for logged-in clients) -->
      <div v-if="auth.isAuthenticated && auth.user?.role === 'client'" class="border-t border-slate-100 pt-8">
        <h3 class="text-lg font-extrabold text-slate-900 mb-6">Laisser un avis</h3>
        <form @submit.prevent="submitReview" class="space-y-5">
          <!-- Star Rating -->
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-3">Note</label>
            <div class="flex items-center gap-2">
              <button
                v-for="i in 5"
                :key="i"
                type="button"
                @click="reviewForm.rating = i"
                class="transition hover:scale-110 active:scale-95"
              >
                <StarIcon
                  class="h-8 w-8"
                  :class="i <= reviewForm.rating ? 'fill-current text-amber-400' : 'text-slate-200 hover:text-amber-300'"
                />
              </button>
            </div>
          </div>

          <!-- Comment -->
          <div>
            <label class="block text-sm font-bold text-slate-700 mb-2">Votre commentaire</label>
            <textarea
              v-model="reviewForm.comment"
              required
              rows="4"
              placeholder="Partagez votre expérience avec ce produit..."
              class="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm outline-none focus:border-brand-500 focus:bg-white transition resize-none"
            ></textarea>
          </div>

          <!-- Error -->
          <p v-if="reviewError" class="text-xs font-bold text-rose-600">{{ reviewError }}</p>

          <div class="flex items-center gap-4">
            <button
              type="submit"
              :disabled="submittingReview || reviewForm.rating === 0"
              class="flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-3.5 text-sm font-bold text-white transition hover:bg-brand-700 shadow-lg shadow-brand-100 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
            >
              <Loader2Icon v-if="submittingReview" class="h-4 w-4 animate-spin" />
              <StarIcon v-else class="h-4 w-4" />
              {{ submittingReview ? 'Envoi...' : 'Publier mon avis' }}
            </button>
            <p class="text-xs text-slate-400 font-medium">
              Votre avis sera visible immédiatement.
            </p>
          </div>
        </form>
      </div>

      <div v-else-if="!auth.isAuthenticated" class="border-t border-slate-100 pt-8 text-center">
        <p class="text-sm text-slate-500 font-medium">
          <RouterLink to="/login" class="text-brand-600 font-bold hover:underline">Connectez-vous</RouterLink>
          pour laisser un avis.
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import {
  ArrowLeftIcon, ZapIcon, BanknoteIcon, ShieldCheckIcon,
  CheckIcon, ShoppingCartIcon, HeartIcon, StarIcon,
  InfoIcon, SunIcon, BatteryIcon, MonitorIcon, BoxIcon,
  Loader2Icon, FileTextIcon, DownloadIcon, MailIcon, MessageCircleIcon
} from 'lucide-vue-next';
import { fetchProduct } from '../../services/products';
import { fetchReviewsByProduct, submitReview as postReview } from '../../services/reviews';
import { useCartStore } from '../../stores/cart';
import { useFavoritesStore } from '../../stores/favorites';
import { useAuthStore } from '../../stores/auth';
import { useSettingsStore } from '../../stores/settings';
import { useToastStore } from '../../stores/toast';
import { extractApiErrorMessage } from '../../utils/api';
import { hasMinTrimmedLength } from '../../utils/validation';
import {
  formatDate as formatLocaleDate,
  formatNumber as formatPrice,
} from '../../utils/format';
import type { Product, Review } from '../../types/models';
import {
  getKitQuoteMailUrl,
  getKitQuoteWhatsAppUrl,
  isKitProduct,
} from '../../utils/product-quotes';

const route = useRoute();
const router = useRouter();
const cart = useCartStore();
const favorites = useFavoritesStore();
const auth = useAuthStore();
const settingsStore = useSettingsStore();
const toast = useToastStore();

const productState = ref<Product | null>(null);
const reviews = ref<Review[]>([]);
const submittingReview = ref(false);
const reviewError = ref('');

const product = computed(
  () =>
    productState.value ?? {
      id: '',
      name: '',
      description: '',
      category: 'panel',
      price: 0,
      wattage: 0,
      stock: 0,
      image: null,
      pdfUrl: null,
      specs: [],
      isApproved: true,
    },
);
const isFav = computed(() => favorites.isFavorite(product.value.id));
const isKit = computed(() => isKitProduct(product.value));
const whatsAppQuoteUrl = computed(() =>
  getKitQuoteWhatsAppUrl(product.value.name, settingsStore.company.whatsapp),
);
const mailQuoteUrl = computed(() =>
  getKitQuoteMailUrl(product.value.name, settingsStore.company.email),
);
const FALLBACK_PDF_URL = '/KIT%20SOLAIRE%20DE%20%2010%20KW.pdf';
const documentationUrl = computed(() => product.value.pdfUrl || FALLBACK_PDF_URL);
const pdfPreviewFailed = ref(false);
const avgRating = computed(() => {
  if (!reviews.value.length) return 0;
  return reviews.value.reduce((s, r) => s + (r.rating ?? 5), 0) / reviews.value.length;
});

const reviewForm = reactive({ rating: 0, comment: '' });

const formatDate = (d: string) =>
  formatLocaleDate(d, { day: '2-digit', month: 'short', year: 'numeric' });

const categoryIcon = computed(() => {
  const cat = product.value.category?.toLowerCase();
  if (cat === 'panel') return SunIcon;
  if (cat === 'battery') return BatteryIcon;
  if (cat === 'inverter') return MonitorIcon;
  return BoxIcon;
});

const isCloudinaryUrl = (url: string) => url.startsWith('https://res.cloudinary.com/');
const isPdfUrl = (url: string) => /\.pdf(?:$|[?#])/i.test(url);

const isCloudinaryImagePdf = computed(() => {
  const url = documentationUrl.value;
  return isCloudinaryUrl(url) && isPdfUrl(url) && url.includes('/image/upload/');
});

const isCloudinaryRawPdf = computed(() => {
  const url = documentationUrl.value;
  return isCloudinaryUrl(url) && isPdfUrl(url) && url.includes('/raw/upload/');
});

const pdfPreviewUrl = computed(() => {
  if (!isCloudinaryImagePdf.value) return documentationUrl.value;

  return documentationUrl.value
    .replace('/image/upload/', '/image/upload/pg_1,f_jpg,q_auto,w_1400/')
    .replace(/\.pdf(?=([?#].*)?$)/i, '.jpg');
});

const showPdfPreviewImage = computed(() => isCloudinaryImagePdf.value && !pdfPreviewFailed.value);
const showPdfIframe = computed(() => !isCloudinaryRawPdf.value && !isCloudinaryImagePdf.value);

watch(documentationUrl, () => {
  pdfPreviewFailed.value = false;
});

const addToCart = () => {
  if (isKit.value) {
    toast.info('Les kits sont disponibles uniquement sur devis.');
    return;
  }

  cart.add({
    id: product.value.id,
    name: product.value.name,
    price: product.value.price,
    image: product.value.image ?? undefined,
    quantity: 1
  });
  toast.success(`${product.value.name} ajouté au panier !`);
};

const toggleFavorite = () => {
  favorites.toggle({
    id: product.value.id,
    name: product.value.name,
    price: product.value.price,
    image: product.value.image ?? undefined,
    category: product.value.category,
    wattage: product.value.wattage,
  });
  if (isFav.value) {
    toast.success('Ajouté à vos favoris !');
  } else {
    toast.success('Retiré des favoris.');
  }
};

const submitReview = async () => {
  if (reviewForm.rating === 0) {
    reviewError.value = 'Veuillez sélectionner une note.';
    return;
  }
  if (!reviewForm.comment.trim()) {
    reviewError.value = 'Veuillez écrire un commentaire.';
    return;
  }
  if (!hasMinTrimmedLength(reviewForm.comment, 10)) {
    reviewError.value = 'Votre commentaire doit contenir au moins 10 caractères.';
    return;
  }
  reviewError.value = '';
  submittingReview.value = true;
  try {
    const newReview = await postReview(product.value.id, {
      rating: reviewForm.rating,
      comment: reviewForm.comment,
    });
    reviews.value.unshift(newReview);
    reviewForm.rating = 0;
    reviewForm.comment = '';
    toast.success('Merci pour votre avis !');
  } catch (err: unknown) {
    reviewError.value = extractApiErrorMessage(
      err,
      "Erreur lors de l'envoi.",
    );
  } finally {
    submittingReview.value = false;
  }
};

onMounted(async () => {
  const id = String(route.params.id);
  try {
    const data = await fetchProduct(id);
    if (data) {
      productState.value = data;
    } else {
      router.push('/404');
      return;
    }
    reviews.value = await fetchReviewsByProduct(id);
  } catch {
    router.push('/404');
  }
});
</script>
