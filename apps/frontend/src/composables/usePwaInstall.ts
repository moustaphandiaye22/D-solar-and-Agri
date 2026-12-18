import { onMounted, onUnmounted, ref } from 'vue';

type InstallChoice = { outcome: 'accepted' | 'dismissed'; platform: string };

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<InstallChoice>;
};

export function usePwaInstall() {
  const installPrompt = ref<InstallPromptEvent | null>(null);
  const isInstalled = ref(false);

  const onBeforeInstallPrompt = (event: Event) => {
    event.preventDefault();
    installPrompt.value = event as InstallPromptEvent;
  };

  const onAppInstalled = () => {
    isInstalled.value = true;
    installPrompt.value = null;
  };

  onMounted(() => {
    isInstalled.value = window.matchMedia('(display-mode: standalone)').matches;
    if (isInstalled.value) return;

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);
  });

  onUnmounted(() => {
    window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.removeEventListener('appinstalled', onAppInstalled);
  });

  const installApp = async () => {
    const prompt = installPrompt.value;
    if (!prompt) return;

    await prompt.prompt();
    await prompt.userChoice;
    installPrompt.value = null;
  };

  return { canInstall: installPrompt, installApp };
}
