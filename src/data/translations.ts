export type LanguageCode = 'en' | 'es' | 'fr' | 'de' | 'pt' | 'hi';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'es', label: 'Spanish', nativeLabel: 'Español' },
  { code: 'fr', label: 'French', nativeLabel: 'Français' },
  { code: 'de', label: 'German', nativeLabel: 'Deutsch' },
  { code: 'pt', label: 'Portuguese', nativeLabel: 'Português' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
];

export interface UITranslations {
  nav: {
    video: string;
    reels: string;
    photo: string;
    stories: string;
    carousel: string;
    moreTools: string;
  };
  downloader: {
    paste: string;
    clear: string;
    download: string;
    processing: string;
    reset: string;
    tryDemo: string;
    exitDemo: string;
    demoBannerTitle: string;
    demoBannerBody: string;
    detectedLabel: string;
    trustLine: string;
    supportedLine: string;
    clipboardDenied: string;
    clipboardEmpty: string;
    retry: string;
  };
  sections: {
    featuresTitle: string;
    featuresSubtitle: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    benefitsTitle: string;
    benefitsSubtitle: string;
    faqTitle: string;
    faqSubtitle: string;
  };
  footer: {
    tagline: string;
    toolsHeading: string;
    moreToolsHeading: string;
    legalHeading: string;
    disclaimer: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, UITranslations> = {
  en: {
    nav: {
      video: 'Video',
      reels: 'Reels',
      photo: 'Photo',
      stories: 'Stories',
      carousel: 'Carousel',
      moreTools: 'All Tools',
    },
    downloader: {
      paste: 'Paste',
      clear: 'Clear',
      download: 'Download',
      processing: 'Checking link…',
      reset: 'New Link',
      tryDemo: 'Preview Demo Mode',
      exitDemo: 'Exit Demo Mode',
      demoBannerTitle: 'Demo Mode Active — Sample Preview Data',
      demoBannerBody:
        'Results shown below use local sample media to demonstrate previews, carousel galleries, and file downloads. No live Instagram data is being fetched.',
      detectedLabel: 'Detected type',
      trustLine: 'Public & authorized media only · Original resolution · No account login required',
      supportedLine: 'Supports Reels, Videos, Photos, Stories, Carousels, IGTV, and Profiles',
      clipboardDenied:
        'Clipboard access was blocked by your browser. Press Ctrl+V (or Cmd+V) inside the input box instead.',
      clipboardEmpty: 'Your clipboard appears to be empty. Copy an Instagram link first.',
      retry: 'Try Again',
    },
    sections: {
      featuresTitle: 'Every Instagram format, one clean workspace',
      featuresSubtitle:
        'Select a dedicated tool tailored to the exact type of public or authorized Instagram media you want to archive.',
      howItWorksTitle: 'How to save Instagram media in three steps',
      howItWorksSubtitle:
        'Works directly inside Chrome, Safari, Firefox, and mobile browsers with zero software installation.',
      benefitsTitle: 'Built for speed, clarity, and responsible access',
      benefitsSubtitle:
        'Designed for creators archiving their own work and teams reviewing publicly authorized social assets.',
      faqTitle: 'Frequently asked questions',
      faqSubtitle:
        'Clear answers about supported formats, file quality, privacy boundaries, and provider configuration.',
    },
    footer: {
      tagline:
        'Clean, browser-based utility for inspecting and saving public or authorized Instagram media in original quality.',
      toolsHeading: 'Downloaders',
      moreToolsHeading: 'Additional Tools',
      legalHeading: 'Legal & Support',
      disclaimer:
        'KlipKeep is an independent tool and is not affiliated with, endorsed by, or sponsored by Instagram or Meta Platforms, Inc. Use KlipKeep only for content you own or are explicitly authorized to download.',
      copyright: 'All rights reserved.',
    },
  },
  es: {
    nav: {
      video: 'Video',
      reels: 'Reels',
      photo: 'Foto',
      stories: 'Historias',
      carousel: 'Carrusel',
      moreTools: 'Herramientas',
    },
    downloader: {
      paste: 'Pegar',
      clear: 'Limpiar',
      download: 'Descargar',
      processing: 'Analizando enlace…',
      reset: 'Nuevo enlace',
      tryDemo: 'Ver modo demo',
      exitDemo: 'Salir del modo demo',
      demoBannerTitle: 'Modo Demo Activo — Datos de muestra',
      demoBannerBody:
        'Los resultados mostrados utilizan archivos de muestra locales para demostrar vistas previas y descargas. No se extraen datos reales de Instagram.',
      detectedLabel: 'Tipo detectado',
      trustLine: 'Solo medios públicos y autorizados · Calidad original · Sin inicio de sesión',
      supportedLine: 'Compatible con Reels, Videos, Fotos, Historias, Carruseles, IGTV y Perfiles',
      clipboardDenied:
        'El navegador bloqueó el acceso al portapapeles. Pega el enlace manualmente con Ctrl+V o Cmd+V.',
      clipboardEmpty: 'Tu portapapeles está vacío. Copia primero un enlace de Instagram.',
      retry: 'Reintentar',
    },
    sections: {
      featuresTitle: 'Cada formato de Instagram en un solo espacio',
      featuresSubtitle:
        'Elige una herramienta dedicada según el tipo de contenido público o autorizado que deseas guardar.',
      howItWorksTitle: 'Cómo guardar medios de Instagram en tres pasos',
      howItWorksSubtitle:
        'Funciona directamente desde el navegador en escritorio y móvil sin instalar aplicaciones.',
      benefitsTitle: 'Diseñado para velocidad, claridad y uso responsable',
      benefitsSubtitle:
        'Pensado para creadores que respaldan su contenido y equipos que gestionan activos autorizados.',
      faqTitle: 'Preguntas frecuentes',
      faqSubtitle:
        'Respuestas claras sobre formatos compatibles, calidad de archivo, privacidad y configuración.',
    },
    footer: {
      tagline:
        'Herramienta web rápida para inspeccionar y guardar medios públicos o autorizados de Instagram en calidad original.',
      toolsHeading: 'Descargadores',
      moreToolsHeading: 'Más herramientas',
      legalHeading: 'Legal y Soporte',
      disclaimer:
        'KlipKeep es una plataforma independiente y no está afiliada ni patrocinada por Instagram o Meta Platforms, Inc. Úsala únicamente con contenido propio o autorizado.',
      copyright: 'Todos los derechos reservados.',
    },
  },
  fr: {
    nav: {
      video: 'Vidéo',
      reels: 'Reels',
      photo: 'Photo',
      stories: 'Stories',
      carousel: 'Carrousel',
      moreTools: 'Outils',
    },
    downloader: {
      paste: 'Coller',
      clear: 'Effacer',
      download: 'Télécharger',
      processing: 'Vérification du lien…',
      reset: 'Nouveau lien',
      tryDemo: 'Aperçu mode démo',
      exitDemo: 'Quitter la démo',
      demoBannerTitle: 'Mode Démo Actif — Aperçu d’exemple',
      demoBannerBody:
        'Les résultats ci-dessous utilisent des médias locaux d’exemple pour illustrer les aperçus et le téléchargement.',
      detectedLabel: 'Type détecté',
      trustLine: 'Médias publics et autorisés uniquement · Qualité originale · Sans connexion',
      supportedLine: 'Compatible Reels, Vidéos, Photos, Stories, Carrousels, IGTV et Profils',
      clipboardDenied:
        'L’accès au presse-papiers a été refusé par le navigateur. Collez le lien avec Ctrl+V ou Cmd+V.',
      clipboardEmpty: 'Votre presse-papiers est vide. Copiez d’abord un lien Instagram.',
      retry: 'Réessayer',
    },
    sections: {
      featuresTitle: 'Chaque format Instagram, une interface épurée',
      featuresSubtitle:
        'Sélectionnez l’outil dédié au format de média public ou autorisé que vous souhaitez archiver.',
      howItWorksTitle: 'Comment enregistrer un média Instagram en trois étapes',
      howItWorksSubtitle:
        'Fonctionne dans votre navigateur sur ordinateur, iOS et Android sans extension.',
      benefitsTitle: 'Conçu pour la rapidité, la clarté et un accès responsable',
      benefitsSubtitle:
        'Pensé pour les créateurs qui archivent leurs publications et les équipes vérifiant des médias publics.',
      faqTitle: 'Questions fréquentes',
      faqSubtitle:
        'Tout savoir sur les formats pris en charge, la résolution, la confidentialité et l’API.',
    },
    footer: {
      tagline:
        'Utilitaire web moderne pour prévisualiser et sauvegarder des médias Instagram publics ou autorisés.',
      toolsHeading: 'Téléchargeurs',
      moreToolsHeading: 'Autres outils',
      legalHeading: 'Légal & Support',
      disclaimer:
        'KlipKeep est un outil indépendant et n’est pas affilié à Instagram ou Meta Platforms, Inc. Utilisez cet outil uniquement pour des contenus autorisés.',
      copyright: 'Tous droits réservés.',
    },
  },
  de: {
    nav: {
      video: 'Video',
      reels: 'Reels',
      photo: 'Foto',
      stories: 'Stories',
      carousel: 'Karussell',
      moreTools: 'Alle Tools',
    },
    downloader: {
      paste: 'Einfügen',
      clear: 'Leeren',
      download: 'Herunterladen',
      processing: 'Link wird geprüft…',
      reset: 'Neuer Link',
      tryDemo: 'Demo-Modus testen',
      exitDemo: 'Demo beenden',
      demoBannerTitle: 'Demo-Modus aktiv — Beispieldaten',
      demoBannerBody:
        'Die angezeigten Ergebnisse nutzen lokale Beispielmedien zur Demonstration der Vorschau- und Download-Oberfläche.',
      detectedLabel: 'Erkannter Typ',
      trustLine: 'Nur öffentliche & autorisierte Medien · Originalqualität · Kein Login nötig',
      supportedLine: 'Unterstützt Reels, Videos, Fotos, Stories, Karussells, IGTV & Profile',
      clipboardDenied:
        'Der Browser hat den Zugriff auf die Zwischenablage blockiert. Fügen Sie den Link mit Strg+V oder Cmd+V ein.',
      clipboardEmpty: 'Die Zwischenablage ist leer. Kopieren Sie zuerst einen Instagram-Link.',
      retry: 'Erneut versuchen',
    },
    sections: {
      featuresTitle: 'Jedes Instagram-Format an einem Ort',
      featuresSubtitle:
        'Wählen Sie das passende Werkzeug für öffentliche oder autorisierte Instagram-Inhalte.',
      howItWorksTitle: 'Instagram-Medien in drei Schritten sichern',
      howItWorksSubtitle:
        'Funktioniert direkt im Browser auf Desktop und Smartphone ohne Softwareinstallation.',
      benefitsTitle: 'Entwickelt für Tempo, Klarheit und verantwortungsvollen Zugriff',
      benefitsSubtitle:
        'Ideal für Creator zur eigenen Archivierung und Teams mit autorisiertem Medienzugriff.',
      faqTitle: 'Häufig gestellte Fragen',
      faqSubtitle:
        'Antworten zu Formaten, Bildqualität, Datenschutz und der Provider-Anbindung.',
    },
    footer: {
      tagline:
        'Klares Browser-Werkzeug zum Prüfen und Speichern öffentlicher oder autorisierter Instagram-Medien.',
      toolsHeading: 'Downloader',
      moreToolsHeading: 'Weitere Tools',
      legalHeading: 'Rechtliches & Hilfe',
      disclaimer:
        'KlipKeep ist ein unabhängiger Dienst und steht in keiner Verbindung zu Instagram oder Meta Platforms, Inc. Bitte laden Sie nur eigene oder autorisierte Inhalte herunter.',
      copyright: 'Alle Rechte vorbehalten.',
    },
  },
  pt: {
    nav: {
      video: 'Vídeo',
      reels: 'Reels',
      photo: 'Foto',
      stories: 'Stories',
      carousel: 'Carrossel',
      moreTools: 'Ferramentas',
    },
    downloader: {
      paste: 'Colar',
      clear: 'Limpar',
      download: 'Baixar',
      processing: 'Verificando link…',
      reset: 'Novo link',
      tryDemo: 'Testar Modo Demo',
      exitDemo: 'Sair do Modo Demo',
      demoBannerTitle: 'Modo Demo Ativo — Dados de Exemplo',
      demoBannerBody:
        'Os resultados abaixo usam mídia local de exemplo para demonstrar prévias, carrosséis e downloads.',
      detectedLabel: 'Tipo detectado',
      trustLine: 'Apenas mídia pública e autorizada · Resolução original · Sem login',
      supportedLine: 'Suporta Reels, Vídeos, Fotos, Stories, Carrosséis, IGTV e Perfis',
      clipboardDenied:
        'O navegador bloqueou o acesso à área de transferência. Use Ctrl+V ou Cmd+V no campo.',
      clipboardEmpty: 'Sua área de transferência está vazia. Copie um link do Instagram primeiro.',
      retry: 'Tentar novamente',
    },
    sections: {
      featuresTitle: 'Todos os formatos do Instagram em um só lugar',
      featuresSubtitle:
        'Escolha uma ferramenta específica para salvar mídia pública ou autorizada do Instagram.',
      howItWorksTitle: 'Como salvar mídia do Instagram em três passos',
      howItWorksSubtitle:
        'Funciona diretamente no navegador no celular e desktop sem instalar aplicativos.',
      benefitsTitle: 'Feito para velocidade, clareza e acesso responsável',
      benefitsSubtitle:
        'Criado para criadores que fazem backup do próprio acervo e equipes que revisam mídia pública.',
      faqTitle: 'Perguntas frequentes',
      faqSubtitle:
        'Respostas diretas sobre formatos, qualidade, privacidade e configuração da API.',
    },
    footer: {
      tagline:
        'Utilitário web rápido e limpo para visualizar e salvar mídia pública ou autorizada do Instagram.',
      toolsHeading: 'Downloaders',
      moreToolsHeading: 'Mais ferramentas',
      legalHeading: 'Legal e Suporte',
      disclaimer:
        'KlipKeep é uma ferramenta independente e não é afiliada ao Instagram ou à Meta Platforms, Inc. Use apenas com conteúdo próprio ou autorizado.',
      copyright: 'Todos os direitos reservados.',
    },
  },
  hi: {
    nav: {
      video: 'वीडियो',
      reels: 'रील्स',
      photo: 'फ़ोटो',
      stories: 'स्टोरीज़',
      carousel: 'कैरोसेल',
      moreTools: 'सभी टूल्स',
    },
    downloader: {
      paste: 'पेस्ट करें',
      clear: 'साफ़ करें',
      download: 'डाउनलोड',
      processing: 'लिंक जांचा जा रहा है…',
      reset: 'नया लिंक',
      tryDemo: 'डेमो मोड देखें',
      exitDemo: 'डेमो बंद करें',
      demoBannerTitle: 'डेमो मोड सक्रिय — नमूना पूर्वावलोकन',
      demoBannerBody:
        'नीचे दिखाए गए परिणाम केवल UI प्रीव्यू और डाउनलोड फ़्लो दिखाने के लिए स्थानीय सैंपल मीडिया का उपयोग करते हैं।',
      detectedLabel: 'पहचाना गया प्रकार',
      trustLine: 'केवल सार्वजनिक व अधिकृत मीडिया · मूल HD गुणवत्ता · लॉगिन आवश्यक नहीं',
      supportedLine: 'Reels, Video, Photo, Story, Carousel, IGTV और Profile का समर्थन',
      clipboardDenied:
        'ब्राउज़र ने क्लिपबोर्ड एक्सेस रोक दिया है। कृपया इनपुट बॉक्स में Ctrl+V या Cmd+V से पेस्ट करें।',
      clipboardEmpty: 'क्लिपबोर्ड खाली है। पहले इंस्टाग्राम लिंक कॉपी करें।',
      retry: 'पुनः प्रयास करें',
    },
    sections: {
      featuresTitle: 'हर इंस्टाग्राम फ़ॉर्मेट के लिए एक साफ टूल',
      featuresSubtitle:
        'उस सार्वजनिक या अधिकृत इंस्टाग्राम मीडिया प्रकार को चुनें जिसे आप सहेजना चाहते हैं।',
      howItWorksTitle: 'तीन आसान चरणों में इंस्टाग्राम मीडिया सेव करें',
      howItWorksSubtitle:
        'बिना किसी ऐप इंस्टॉलेशन के सीधे मोबाइल और डेस्कटॉप ब्राउज़र में काम करता है।',
      benefitsTitle: 'तेज़ी, स्पष्टता और ज़िम्मेदार उपयोग के लिए निर्मित',
      benefitsSubtitle:
        'अपने कंटेंट का बैकअप लेने वाले क्रिएटर्स और सार्वजनिक मीडिया प्रबंधित करने वाली टीमों के लिए।',
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqSubtitle:
        'समर्थित फ़ॉर्मेट, गुणवत्ता, गोपनीयता और प्रोवाइडर सेटअप से जुड़े स्पष्ट उत्तर।',
    },
    footer: {
      tagline:
        'सार्वजनिक या अधिकृत इंस्टाग्राम मीडिया को मूल गुणवत्ता में प्रीव्यू और सेव करने का आधुनिक वेब टूल।',
      toolsHeading: 'डाउनलोडर्स',
      moreToolsHeading: 'अतिरिक्त टूल्स',
      legalHeading: 'कानूनी व सहायता',
      disclaimer:
        'KlipKeep एक स्वतंत्र सेवा है और इसका Instagram या Meta Platforms, Inc. से कोई संबंध नहीं है। केवल अपने या अधिकृत कंटेंट के लिए उपयोग करें।',
      copyright: 'सर्वाधिकार सुरक्षित।',
    },
  },
};
