import Design from '../sections/Design';
import Opening from '../sections/Opening';
import Portrait from '../sections/Portrait';
import About from '../sections/About';
import Work from '../sections/Work';
import Films from '../sections/Films';
import Sheet from '../sections/Sheet';
import Services from '../sections/Services';
import Contact from '../sections/Contact';
import { GalleryAbout, GalleryArchive, GalleryContact, GalleryFilms, GalleryHero, GalleryServices, GalleryWork } from './GalleryTabs';
import { CinemaContact, CinemaCredits, CinemaDailies, CinemaFilms, CinemaProgramme, CinemaScenes, CinemaTitles } from './CinemaTabs';
import { LightTableCards, LightTableFilms, LightTableLetter, LightTableNotebook, LightTablePinboard, LightTableStack, LightTableTable } from './LightTableTabs';

/* The editor's tabs follow the design in use: each design gets the sections it really
   has, named and drawn the way the site shows them. `covers` lists the content areas a
   tab edits (see SECTION_SLICES in lib/store.js), for "unpublished changes" dots and
   for jumping to a problem before publishing. */

export const FACE_NAMES = { original: 'Original', gallery: 'Gallery', cinema: 'Cinema', lighttable: 'Light Table' };

const DESIGN_TAB = { id: 'design', n: '00', title: 'Design', desc: 'Choose your site’s look', Comp: Design, covers: ['design'], tip: 'Four designs for the same content. Switch any time: your words and photos carry over. The other tabs change to match the design you pick.' };

const TABS = {
  original: [
    { id: 'opening', title: 'Opening', desc: 'Studio name and tagline', Comp: Opening, tip: 'The first screen visitors see: your studio name over the 3D camera. The red scroll badge invites them to scroll.' },
    { id: 'portrait', title: 'Portrait', desc: 'Your photo, name and intro', Comp: Portrait, tip: 'After the camera “takes the shot”, this print of you develops on screen.' },
    { id: 'about', title: 'About', desc: 'Your story, numbers, kit', Comp: About, tip: 'Your statement, the big numbers, the photo and what is in your bag.' },
    { id: 'work', title: 'Selected work', desc: 'Heading, projects, photos', Comp: Work, tip: 'The heading, then each film frame is a project. Its series photos open when a visitor clicks it.' },
    { id: 'films', title: 'Films', desc: 'Videos (YouTube links)', Comp: Films, tip: 'Each card looks like a video player on the site. Paste a YouTube link and the video plays right on your site.' },
    { id: 'sheet', title: 'Contact sheet', desc: 'Heading and photo grid', Comp: Sheet, tip: 'The heading and a grid of single frames. Drag to reorder, or drop several photos on “Add photos”.' },
    { id: 'services', title: 'Services', desc: 'What you offer', Comp: Services, tip: 'The scrolling words and the list of services, each with a photo shown on hover.' },
    { id: 'contact', title: 'Contact & footer', desc: 'Availability, email, links', Comp: Contact, tip: 'How people reach you. The contact form itself is automatic.' },
  ],
  gallery: [
    { id: 'opening', covers: ['opening', 'portrait'], title: 'Header & hero', desc: 'Name, intro, your portrait', Comp: GalleryHero, tip: 'The top of your site: the menu bar, your name and intro, and your portrait beside them.' },
    { id: 'about', title: 'About', desc: 'Your story, numbers, kit', Comp: GalleryAbout, tip: 'Your statement, a photo, the big numbers and what is in your bag.' },
    { id: 'work', title: 'Selected work', desc: 'Heading, projects, photos', Comp: GalleryWork, tip: 'Your projects in a two-column gallery. Each opens its series photos when clicked.' },
    { id: 'films', title: 'Films', desc: 'Videos (YouTube links)', Comp: GalleryFilms, tip: 'Video cards. Paste a YouTube link and the video plays right on your site.' },
    { id: 'sheet', title: 'Archive', desc: 'Heading and photo wall', Comp: GalleryArchive, tip: 'A wall of single photos in their own shapes. Drag to reorder, or drop several photos on “Add photos”.' },
    { id: 'services', title: 'Services', desc: 'What you offer', Comp: GalleryServices, tip: 'The list of what you shoot, with your services below.' },
    { id: 'contact', title: 'Contact & footer', desc: 'Availability, email, links', Comp: GalleryContact, tip: 'How people reach you. The contact form itself is automatic.' },
  ],
  cinema: [
    { id: 'opening', title: 'Title sequence', desc: 'The film title over your work', Comp: CinemaTitles, tip: 'After a 3 · 2 · 1 countdown, your studio name appears like a film title over a slideshow of your work.' },
    { id: 'portrait', covers: ['portrait', 'about'], title: 'Opening credits', desc: 'Portrait, quote, credits', Comp: CinemaCredits, tip: 'Your quote, your portrait and your story, written like a film’s opening credits.' },
    { id: 'work', title: 'Scenes', desc: 'Projects as full-screen scenes', Comp: CinemaScenes, tip: 'Each project is a full-screen scene. Its series photos open when a visitor clicks it.' },
    { id: 'films', title: 'Now showing', desc: 'Videos (YouTube links)', Comp: CinemaFilms, tip: 'Your films on a cinema screen. Paste a YouTube link and the video plays right on your site.' },
    { id: 'sheet', title: 'Dailies', desc: 'Rolling film strips', Comp: CinemaDailies, tip: 'Single frames that roll past in film strips. Drag to reorder, or drop several photos on “Add photos”.' },
    { id: 'services', title: 'Programme', desc: 'Services as tickets', Comp: CinemaProgramme, tip: 'What you shoot, and each service printed as a cinema ticket.' },
    { id: 'contact', title: 'Contact & end credits', desc: 'Availability, email, links', Comp: CinemaContact, tip: '“Book a screening” (the contact form is automatic) and the end credits with your links.' },
  ],
  lighttable: [
    { id: 'opening', covers: ['opening', 'portrait'], title: 'The table', desc: 'Your note and the prints', Comp: LightTableTable, tip: 'The first screen: a note with your studio name, surrounded by prints visitors can drag around.' },
    { id: 'about', covers: ['about', 'portrait'], title: 'Notebook', desc: 'Your story, numbers, kit', Comp: LightTableNotebook, tip: 'Your about page as an open notebook, with a taped photo and sticker numbers.' },
    { id: 'work', title: 'Print stack', desc: 'Projects as a stack of prints', Comp: LightTableStack, tip: 'Your projects as a stack of prints that peel away one by one. Each opens its series photos.' },
    { id: 'films', title: 'Films', desc: 'Videos (YouTube links)', Comp: LightTableFilms, tip: 'Video cards like prints on the desk. Paste a YouTube link and the video plays right on your site.' },
    { id: 'sheet', title: 'Pinboard', desc: 'Heading and pinned photos', Comp: LightTablePinboard, tip: 'Single photos pinned to a corkboard. Drag to reorder, or drop several photos on “Add photos”.' },
    { id: 'services', title: 'Index cards', desc: 'What you offer', Comp: LightTableCards, tip: 'Each service on an index card, with what you shoot as tags below.' },
    { id: 'contact', title: 'Letter & footer', desc: 'Availability, email, links', Comp: LightTableLetter, tip: 'The contact form as a letter (it works automatically), your stamp and your links.' },
  ],
};

export function tabsFor(face) {
  const list = TABS[face] || TABS.original;
  return [DESIGN_TAB, ...list.map((t, i) => ({ covers: [t.id], ...t, n: String(i + 1).padStart(2, '0') }))];
}

// the tab that edits a content area (e.g. "portrait" lives in "Header & hero" in Gallery)
export function tabFor(tabs, id) {
  return tabs.find((t) => t.id === id) || tabs.find((t) => t.covers.includes(id)) || tabs[1];
}
