/**
 * Where each effect earns its place on a page, and where something else does the job better.
 * Written by hand, because no part of the code knows it. Everything else on an effect's page is
 * read from the registry. A page for an effect that is missing here fails the build.
 */
export type Guidance = { use: string[]; avoid: string[] };

export const guidance: Record<string, Guidance> = {
  "liquid-fill-button": {
    use: ["The one main action of a hero or a pricing plan", "A flat, single-colour button that needs some life", "Pages where people arrive from every side, since the fill starts where they do"],
    avoid: ["A row of several equal buttons, where each one would flood in passing", "A button with a gradient or a picture in it: the fill covers it"],
  },
  "magnetic-button": {
    use: ["A single call to action with plenty of space around it", "A round or icon button in a portfolio", "A button that should be felt more than seen"],
    avoid: ["Buttons close together, which would pull against each other", "Pages mostly seen on phones: without a cursor it stays still"],
  },
  "border-trace-button": {
    use: ["An outlined button, or the second action beside a solid one", "Dark hero sections, where the light shows best", "Products about power, signal or connection"],
    avoid: ["A button that also has a loading state: people read a moving border as one", "A solid button with no border to trace"],
  },
  "scramble-button": {
    use: ["Developer tools, security and anything with a terminal in it", "Short labels, in capitals or a monospaced face", "One button on a page that is otherwise calm"],
    avoid: ["Long labels, which take a while to become readable again", "A checkout or a form, where the label has to be clear at every moment"],
  },
  "relay-arrow-button": {
    use: ["Links that lead somewhere: read on, see the project, visit the site", "The last action of a card or a section", "A label that already ends in an arrow"],
    avoid: ["Actions that do not go anywhere, such as save or send", "Very small buttons, where the window for the arrow gets lost"],
  },
  "spotlight-card": {
    use: ["An AI assistant, a support agent or a feature in a dark section", "A grid of features, where the light moves from card to card", "Cards with a quiet surface and one thing to say"],
    avoid: ["Cards filled with a photo, which hides the light", "A dense dashboard, where the glow gets in the way of reading"],
  },
  "weigh-card": {
    use: ["Food, coffee, parcels or anything else sold by weight", "One featured product with a price", "A shop where the pictures are cut out, with nothing behind them"],
    avoid: ["Things whose weight does not matter to the person buying", "A long grid of products: one on a page is a delight, twelve are not"],
  },
  "sundial-card": {
    use: ["A feature card for sales, analytics or reports", "Five to seven values that can be told apart by height", "Any small scene of things standing on the ground"],
    avoid: ["Figures people have to read exactly: use a real chart", "More than seven bars, whose shadows would run into each other"],
  },
  "clothesline-cards": {
    use: ["The team section of a studio, a shop or a small company", "Three or four people, each with one line to say", "Snapshots, postcards or anything else that could hang on a peg"],
    avoid: ["Large teams: past four the cards get too small", "Long biographies, which do not fit on the back of a card"],
  },
  "fan-stack": {
    use: ["The way into a collection, an album or a print shop", "Three to five pictures in the same format", "A project that is better shown by a few pictures than by one"],
    avoid: ["Pictures that have to be seen whole: the ones behind are always partly covered", "A gallery people browse picture by picture"],
  },
  "compass-card": {
    use: ["A message about focus, direction or a team pulling together", "A wide card in a hero or a closing section", "A place that would otherwise get a stock pattern"],
    avoid: ["Small cards: the field needs room to turn", "Behind a paragraph of text"],
  },
  "crumpled-paper": {
    use: ["Terms, a guarantee or a refund policy, near the end of a pricing page", "A note from the founder", "Anything people expect not to like, when it is good news"],
    avoid: ["Text people must read before they act: at rest it is hidden in the ball", "More than a few short lines"],
  },
  "cipher-card": {
    use: ["An identity check at sign-up: a passport, a licence or a pass", "Security, payments and encryption", "Showing that a product is code underneath"],
    avoid: ["A card with links or buttons in it: the part that has turned to code cannot be pressed", "Content people need to read while they point at it"],
  },
  "electric-border-card": {
    use: ["The one plan or product you want noticed first", "Energy, chargers, gaming and developer tools", "Dark cards with a light, saturated colour"],
    avoid: ["More than one or two on a page", "Calm subjects, such as health or finance"],
  },
  "analyzer-card": {
    use: ["Computer vision, scanning or quality control", "A product whose ingredients or parts are worth naming", "One detailed picture with four or five clear parts"],
    avoid: ["Pictures without separate parts to point at", "Claims about real measurements: the figures come from the cursor"],
  },
  "tear-ticket": {
    use: ["Events, travel, cinema and coupons", "A booking or a discount that can be claimed", "Two pieces of information where the second belongs on a stub"],
    avoid: ["Cards with nothing to tear off", "Very narrow columns, where the stub takes half the width"],
  },
  "hinge-card": {
    use: ["One big figure up front, with two more facts behind it", "Smart home, energy, weather and travel widgets", "A preview of what is inside, before someone opens it"],
    avoid: ["Hiding something people need: only a strip is uncovered", "Long text on the inside"],
  },
  "exploded-card": {
    use: ["Showing what a product is made of: a bank card, a mattress, a phone", "A software stack, with a layer for each part", "The section that explains why it costs what it does"],
    avoid: ["Things with fewer than three layers or more than six", "Layers that are solid all over: nothing under them would show"],
  },
  "full-quote-card": {
    use: ["Customer quotes, where the short version is the headline", "Reviews that are better with their context", "One strong voice in the middle of a landing page"],
    avoid: ["Quotes of one sentence: there is nothing to open", "Languages written without spaces between words"],
  },
  "scrub-image": {
    use: ["A product seen from all sides", "A process in steps: a build, a recipe, a growing plant", "A before and after with everything in between"],
    avoid: ["Pictures that have nothing to do with each other: use a carousel", "Fewer than eight frames, which jump instead of moving"],
  },
  "register-print": {
    use: ["Posters, print shops, festivals and record sleeves", "Bold, flat artwork with large shapes", "The picture at the top of an event page"],
    avoid: ["Photos of people, who look out of focus at rest", "Pictures with small text in them"],
  },
  "louvre-image": {
    use: ["Before and after: a room, a garden, a restored building", "Day and night, or summer and winter, of one place", "Two campaigns that share one frame"],
    avoid: ["Pictures with a face in the middle, which the slats cut up", "Showing the second picture for long: it is there while someone points"],
  },
  "crop-image": {
    use: ["A picture with one detail that matters: a clasp, a view, a signature", "Portfolio work, with a caption beside the detail", "Property and product photos"],
    avoid: ["Pictures without a clear subject", "Anything important in the caption only: phones show it for two seconds"],
  },
  "depth-image": {
    use: ["Landscapes, travel and storytelling", "Illustrations that are already drawn in layers", "A calm, wide picture at the top of a page"],
    avoid: ["Ordinary photos: they first have to be cut into layers", "Pictures where every part matters equally"],
  },
  "stagger-text": {
    use: ["Links in a menu or a footer", "Short headings and names of projects", "Anywhere a colour change alone feels flat"],
    avoid: ["Whole sentences: the wave takes too long to cross them", "Text in scripts that join their letters"],
  },
  "draw-underline": {
    use: ["Links inside a paragraph", "Navigation and footers", "The safe choice when an effect should not be noticed"],
    avoid: ["Links that wrap over two lines", "Links with nothing else to mark them as links, such as a colour"],
  },
  "blur-swap-link": {
    use: ["A label with a second meaning: the name, then the action", "A single link that ends a section", "Photography, optics and film"],
    avoid: ["Two labels of very different length: the link keeps room for the longer one", "A second label that says something people need: screen readers get only the first"],
  },
  "slide-marquee-link": {
    use: ["Large links in a menu that fills the screen", "The email address or the project list of a portfolio", "Labels of one to three words"],
    avoid: ["Body text, where the movement pulls the eye away", "Labels that wrap"],
  },
  "peek-link": {
    use: ["A list of projects, places or articles, with the picture kept out of the way", "Names mentioned in a sentence", "Pages where the text comes first"],
    avoid: ["Pictures people need to see: phones never show them", "Links near the edge of a narrow column, where the picture covers the text"],
  },
  "cut-word": {
    use: ["One short word in very large type", "A knife, a barber, a film editor, a sale", "A heading with a small secret in it"],
    avoid: ["Small text, where the line inside cannot be read", "Words that must not look broken, such as a safety notice"],
  },
  "echo-text": {
    use: ["Sound, music, radio and events", "One loud word in a hero", "Bold type on a flat background"],
    avoid: ["On top of a photo or a gradient: the outlines are filled with one colour", "Thin type, whose outlines run together"],
  },
  "sag-text": {
    use: ["Rest, comfort, textiles and hammocks", "One friendly word in large type", "A page that does not take itself too seriously"],
    avoid: ["Serious news or prices", "More than a word or two"],
  },
  "bracket-link": {
    use: ["Links in a sentence on a portfolio", "Developer and editorial pages", "Marking the current item in a short menu"],
    avoid: ["Dense paragraphs with a link in every line: the brackets need some room at the sides", "Links longer than one line"],
  },
  "split-address": {
    use: ["The contact section at the end of a page", "An email address, a web address or a username with parts worth explaining", "Small companies, where a person answers"],
    avoid: ["Addresses without parts that mean something", "Small text: the address should be the largest thing in its section"],
  },
  "glide-highlight": {
    use: ["The main navigation of a site", "Tabs, filters and segmented controls", "A sidebar, with the highlight running down it"],
    avoid: ["Items that wrap over two rows", "Links scattered through a page: they have to stand side by side"],
  },
  "row-flood": {
    use: ["Tour dates, opening hours and job lists", "A list of services or projects, one line each", "Long lists people run down with the cursor"],
    avoid: ["Rows with pictures in them, which the colour covers", "Tables with several links in one row"],
  },
  "sibling-recede": {
    use: ["A large menu of four to seven words", "A short list where one choice matters", "Portfolios with the projects as big type"],
    avoid: ["Long lists: the far items get hard to read", "Small text, which should not be made fainter"],
  },
  "dock-swell": {
    use: ["A row of app icons or tools", "Logos of the things you work with", "Five to nine square items of one size"],
    avoid: ["Items with text in them, which would scale with it", "Rows that have to fit more than ten"],
  },
  "plucked-list": {
    use: ["Questions and answers at the end of a page", "A short list of services with lines between them", "Music, instruments and craft"],
    avoid: ["Lists without dividers", "Tables of figures, where a moving line gets in the way"],
  },
  "avatar-part": {
    use: ["The people behind a product, or the customers who use it", "Who is on a project, in little space", "Five to eight faces"],
    avoid: ["More people than fit in one row: show a few and a number", "Faces that say nothing when chosen: pair it with a name"],
  },
  "file-drawer": {
    use: ["Selected work, case studies or an archive", "Three to six things with a short name each", "Studios, lawyers, libraries and record shops"],
    avoid: ["Long lists: every file adds to the height", "Items without a name to print on the tab"],
  },
  "breathe-panels": {
    use: ["Three to five services, places or rooms", "Pictures that still work when they are cropped to a strip", "A full-width row in the middle of a page"],
    avoid: ["Narrow columns, where the closed panels become slivers", "Panels with paragraphs in them"],
  },
  "tumbler-price": {
    use: ["Monthly and yearly prices of one plan", "A discount: the old price rolling to the new", "Two prices with the same number of digits, or nearly"],
    avoid: ["Prices that keep changing by themselves", "The only place the second price is shown: phones need a press to see it"],
  },
  "gauge-stat": {
    use: ["A score, a speed or a level out of a known maximum", "One figure in a results section", "Tools for performance, cars and energy"],
    avoid: ["Figures without a scale, such as a number of customers", "Several in a row, which start to look like a dashboard"],
  },
  "subscription-calendar": {
    use: ["A budgeting app or a bank", "Anything that happens on fixed days and costs something", "Four to eight payments in a month"],
    avoid: ["Picking a date: it is a picture of a month, not a control", "Months with a payment on almost every day"],
  },
  "drop-stat": {
    use: ["The row of numbers in the middle of a landing page", "One figure of two to four digits you are proud of", "A launch, a record or a countdown that has finished"],
    avoid: ["Figures with decimals or separators: it takes a whole number", "Several side by side, all falling at once"],
  },
  "door-button": {
    use: ["A label with a promise behind it: book a table, then see you at eight", "Restaurants, hotels, events and shops", "A wide button, with room for the doors to open"],
    avoid: ["Putting the real action behind the doors: screen readers do not get it", "Small buttons"],
  },
  "peel-button": {
    use: ["Offers, stickers, packaging and children's brands", "A button with a colour of its own under it", "Playful pages, once"],
    avoid: ["Outlined buttons: there is no face to peel", "Formal pages, such as legal or medical ones"],
  },
  "trade-places-button": {
    use: ["Buttons with an icon and a short label", "Swapping, sending, sharing and transferring", "A header, where the button is small but seen often enough to be found"],
    avoid: ["Buttons without an icon", "Long labels, which travel too far"],
  },
  "halftone-button": {
    use: ["Print, music, comics and streetwear", "Large buttons, where the dots have room", "Two strong colours that contrast"],
    avoid: ["Small buttons, where the dots turn to noise", "Two colours that are close together"],
  },
  "water-button": {
    use: ["Drinks, spas, skincare and swimming", "The main action of a hero, with space around it", "One on a page"],
    avoid: ["Tight rows: its edge reaches past the button", "Square or outlined buttons: it is always a drop"],
  },
};
