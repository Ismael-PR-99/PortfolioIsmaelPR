export const languages = {
  es: 'Español',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const ui = {
  es: {
    // Nav
    'nav.inicio': 'Inicio',
    'nav.stack': 'Stack',
    'nav.trayectoria': 'Trayectoria',
    'nav.proyectos': 'Proyectos',
    'nav.contacto': 'Contacto',
    'nav.menu.open': 'Abrir menú',
    'nav.menu.close': 'Cerrar menú',

    // Hero
    'hero.badge': 'Abierto a nuevas oportunidades',
    'hero.greeting': 'Hola, soy',
    'hero.role': 'Desarrollador Web Full Stack',
    'hero.bio':
      'En Kentia Engineering trabajo en IA aplicada y ciberseguridad: entreno modelos de lenguaje que corren en local en Mac mini M4, construyo asistentes y RAG, y audito aplicaciones web. Base full stack con Python, FastAPI, React y PostgreSQL.',
    'hero.chip.location': 'Sevilla, España',
    'hero.chip.level': 'Junior',
    'hero.chip.type': 'Full Stack',
    'hero.cta.projects': 'Ver proyectos',
    'hero.cta.cv': 'Descargar CV',
    'hero.now.label': 'Ahora',
    'hero.now.role': 'IA y Ciberseguridad en Kentia Engineering',
    'hero.scroll': 'Desplázate',
    'hero.stat.projects': 'Proyectos',
    'hero.stat.techs': 'Tecnologías',
    'hero.stat.milestones': 'Hitos',

    // Stack
    'stack.label': 'Tecnologías',
    'stack.title': 'Mi stack técnico',
    'stack.subtitle':
      'Herramientas y frameworks con los que trabajo en proyectos reales.',
    'stack.backend.title': 'Backend',
    'stack.backend.desc': 'Lógica de negocio, APIs y arquitectura del servidor',
    'stack.frontend.title': 'Frontend',
    'stack.frontend.desc': 'Interfaces de usuario, componentes y experiencia visual',
    'stack.database.title': 'Bases de datos',
    'stack.database.desc': 'Diseño, consultas y administración de datos',
    'stack.tools.title': 'Herramientas',
    'stack.tools.desc': 'Flujo de trabajo, control de versiones y despliegue',

    // Timeline
    'timeline.label': 'Trayectoria',
    'timeline.title': 'Mi camino hasta aquí',
    'timeline.subtitle':
      'Formación y experiencia que me han dado las bases para trabajar en proyectos reales.',
    'timeline.filter.all': 'Todo',
    'timeline.filter.experience': 'Experiencia',
    'timeline.filter.education': 'Educación',
    'timeline.current': 'En curso',
    'timeline.present': 'Actualidad',
    'timeline.badge.education': 'Formación',
    'timeline.badge.cert': 'Certificación',
    'timeline.badge.experience': 'Prácticas',
    'timeline.badge.job': 'Empleo',

    // Projects
    'projects.label': 'Proyectos',
    'projects.title': 'Proyectos y experiencia',
    'projects.subtitle':
      'Experiencia profesional, proyectos para clientes y proyectos propios.',
    'projects.group.professional': 'Experiencia profesional',
    'projects.group.client': 'Trabajo para clientes',
    'projects.group.personal': 'Proyectos personales y de formación',
    'projects.badge.professional': 'Kentia Engineering',
    'projects.badge.client': 'Cliente real',
    'projects.live': 'En producción',
    'projects.cta.app': 'Ver app',
    'projects.cta.github': 'GitHub',
    'projects.cta.download': 'Descargar app de escritorio',
    'projects.cta.pdf': 'Guía en PDF',
    'projects.spec.role': 'Rol',
    'projects.spec.year': 'Año',
    'projects.spec.stack': 'Stack',
    'projects.spec.context': 'Contexto',
    'projects.more': 'Más repositorios en GitHub',


    // Contact
    'contact.label': 'Contacto',
    'contact.title': 'Conectemos',
    'contact.subtitle':
      'Estoy abierto a nuevas oportunidades laborales.\nSi tienes un proyecto o una oferta, hablemos.',
    'contact.linkedin.desc': 'Perfil profesional',
    'contact.github.desc': 'Código y proyectos',
    'contact.instagram.desc': 'Día a día',
    'contact.cv.divider': 'o descarga mi CV',
    'contact.cv.btn': 'Descargar CV — PDF',

    // Footer
    'footer.built': 'Hecho con',
  },

  en: {
    // Nav
    'nav.inicio': 'Home',
    'nav.stack': 'Stack',
    'nav.trayectoria': 'Journey',
    'nav.proyectos': 'Projects',
    'nav.contacto': 'Contact',
    'nav.menu.open': 'Open menu',
    'nav.menu.close': 'Close menu',

    // Hero
    'hero.badge': 'Open to new opportunities',
    'hero.greeting': 'Hi, I\'m',
    'hero.role': 'Full Stack Web Developer',
    'hero.bio':
      'At Kentia Engineering I work on applied AI and cybersecurity: I train language models that run locally on Mac mini M4 machines, build assistants and RAG, and audit web applications. Full stack background with Python, FastAPI, React and PostgreSQL.',
    'hero.chip.location': 'Seville, Spain',
    'hero.chip.level': 'Junior',
    'hero.chip.type': 'Full Stack',
    'hero.cta.projects': 'See projects',
    'hero.cta.cv': 'Download CV',
    'hero.now.label': 'Now',
    'hero.now.role': 'AI & Cybersecurity at Kentia Engineering',
    'hero.scroll': 'Scroll',
    'hero.stat.projects': 'Projects',
    'hero.stat.techs': 'Technologies',
    'hero.stat.milestones': 'Milestones',

    // Stack
    'stack.label': 'Technologies',
    'stack.title': 'My tech stack',
    'stack.subtitle': 'Tools and frameworks I use in real projects.',
    'stack.backend.title': 'Backend',
    'stack.backend.desc': 'Business logic, APIs and server architecture',
    'stack.frontend.title': 'Frontend',
    'stack.frontend.desc': 'User interfaces, components and visual experience',
    'stack.database.title': 'Databases',
    'stack.database.desc': 'Schema design, queries and data management',
    'stack.tools.title': 'Tools',
    'stack.tools.desc': 'Workflow, version control and deployment',

    // Timeline
    'timeline.label': 'Journey',
    'timeline.title': 'My path so far',
    'timeline.subtitle':
      'Training and experience that gave me the foundation to work on real projects.',
    'timeline.filter.all': 'All',
    'timeline.filter.experience': 'Experience',
    'timeline.filter.education': 'Education',
    'timeline.current': 'Ongoing',
    'timeline.present': 'Present',
    'timeline.badge.education': 'Education',
    'timeline.badge.cert': 'Certificate',
    'timeline.badge.experience': 'Internship',
    'timeline.badge.job': 'Employed',

    // Projects
    'projects.label': 'Projects',
    'projects.title': 'Projects & experience',
    'projects.subtitle':
      'Professional work, client projects and personal builds.',
    'projects.group.professional': 'Professional experience',
    'projects.group.client': 'Client work',
    'projects.group.personal': 'Personal & academic projects',
    'projects.badge.professional': 'Kentia Engineering',
    'projects.badge.client': 'Real client',
    'projects.live': 'Live',
    'projects.cta.app': 'View app',
    'projects.cta.github': 'GitHub',
    'projects.cta.download': 'Download desktop app',
    'projects.cta.pdf': 'PDF guide',
    'projects.spec.role': 'Role',
    'projects.spec.year': 'Year',
    'projects.spec.stack': 'Stack',
    'projects.spec.context': 'Context',
    'projects.more': 'More repositories on GitHub',


    // Contact
    'contact.label': 'Contact',
    'contact.title': 'Let\'s connect',
    'contact.subtitle':
      'I\'m open to new job opportunities.\nIf you have a project or an offer, let\'s talk.',
    'contact.linkedin.desc': 'Professional profile',
    'contact.github.desc': 'Code and projects',
    'contact.instagram.desc': 'Day to day',
    'contact.cv.divider': 'or download my CV',
    'contact.cv.btn': 'Download CV — PDF',

    // Footer
    'footer.built': 'Built with',
  },
} as const;

export type UiKey = keyof typeof ui.es;
