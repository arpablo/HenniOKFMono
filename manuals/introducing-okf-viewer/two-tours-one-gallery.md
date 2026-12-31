---
type: Article
title: "The $450 Million Painting That Hangs in Two Places at Once"
description: "Part 4 of 7. Why a table of contents finds every page and still tells no story, and how a map lays a new path through the same pages. You can read it in one go or take it along as an e-book or a PDF."
tags: [okf, maps, reading, e-books, pdf, navigation, series]
generated: { by: claude-code/2.1.358, at: "2026-12-31T10:45:00Z" }
---

![A brushed steel board with rows of small walnut tiles, and a thin steel wire that finds its own way from a walnut knob at the lower left to another at the upper right](images/photo-route.jpg)

In 1958 a painting of Christ with a crystal orb was sold for 45 pounds.
In 2017 it was sold again. This time it cost 450.3 million dollars, and no
painting is known to have cost more.

By then it was sold as a Leonardo, which some experts dispute to this day.
But look at where Christie's put it. The Salvator Mundi did not come up
among the Old Masters. The auction house sold the picture in an evening of
contemporary art, in the company of Warhol and Basquiat.

The same panel, the same paint, other neighbours. And suddenly you look at
it differently.

Your knowledge works like that too. What a page tells you depends on the
page you read before it. This article is about choosing that page on
purpose.

*This is part 4 of a series of seven articles on the OKF Viewer. You can
read it on its own. [Part 1](from-obsidian-to-a-viewer.md) tells why the
viewer exists, [part 2](a-library-of-bundles.md) how it grew into a
library, and [part 3](okf-as-a-contract.md) how tables and notes find
their way into it.*

# A gallery where nothing gets lost

One of my example bundles is called My Virtual Gallery. It holds 64 famous
paintings since 1500, the 54 people who painted them, 21 styles, 32 museums
and other places, and six pages on the art market.

Like every tidy [bundle](glossary.md#bundle) it has an `index.md` in each
folder that lists what is inside. The viewer builds the table of contents
from these lists. Paintings stand with paintings, painters with painters,
museums with museums.

This is a very good order. Whatever you look for, you know which drawer to
open. Every page has its place, and no page is out of reach.

Now try to read it from top to bottom.

You start with 64 paintings in a row. Then come 54 lives of painters. Only
after that does anyone explain what Baroque means. By then you have walked
past Caravaggio, Rubens and Velázquez without knowing what they had in
common.

Nothing is wrong with the table of contents. It answers the question
"Where is it?" It was never meant to answer "Where do I begin?"

# Every museum knows the trick

A museum has a floor plan, and it has guided tours. The floor plan shows
every room. The tour leaves most rooms out, starts somewhere on purpose and
tells you why the next picture comes next.

Nobody moves the paintings for a tour.

A [map](details/maps.md) is such a tour for a bundle. It is one more page,
of the type `OKF-Map`, with a list of links in the order you want them to
be read. The gallery has two of them, and they stand as cards on its start
page.

![The start page of My Virtual Gallery with the cards of the maps History of Painting and Paintings as Investments](images/gallery-maps.png)

**History of Painting** walks through 21 styles in order of time. Each
style is explained first, and then come the paintings that stand for it.
Baroque now comes right before Caravaggio, where you need it.

**Paintings as Investments** follows the money. It begins with
popes and patrons and ends with the question of whether a painting is a good
investment at all. It needs only 35 pages for that and leaves out the rest.

# One painting, two stories

Now it gets interesting. All 29 paintings on the money tour are on the
history tour as well. The Salvator Mundi is one of them.

On the first tour it opens the High Renaissance. You have just read what
that style is about, and one click later you stand in front of the Mona
Lisa. You look at hands, light and a soft face.

On the second tour you come from a de Kooning that changed hands for about
300 million dollars. You read about the 45 pounds, the restoration and the
quarrel over who painted it. Then a swimming pool by Hockney follows, for
90.3 million. You look at a price.

![Salvator Mundi between different neighbours in the table of contents and in the two maps](images/infographic-maps.png)

It is one page. It has one text, one address and one place for comments.
If someone corrects a date on it, both tours are correct.

While you follow a map, the viewer walks with you. The contents on the left
show the tour, and **Previous** and **Next** follow it. A link in the text
keeps you on the tour as long as the page it leads to belongs to it. And
when you have had enough, the name of the bundle leads you back to the
floor plan.

![The page Salvator Mundi read along the map Paintings as Investments, with the contents of the map on the left](images/gallery-map-page.png)

# A tour is a list you can type

You might expect a tool for this, with boxes and arrows. There is none, and
you will not miss it. This is a piece of the money tour, shortened.

```markdown
---
type: OKF-Map
title: "Paintings as Investments"
description: "How prices for paintings grew."
---

* [The Boom of 1987 to 1990](../market/japanese-boom.md)
  * [Sunflowers](../paintings/sunflowers.md) - 24.75 million pounds
  * [Portrait of Dr Gachet](../paintings/portrait-of-dr-gachet.md)
* [The Monster Prices](../market/monster-prices.md)
  * [Salvator Mundi](../paintings/salvator-mundi.md)
```

Links in a list, indented where a chapter has parts. The real one adds an
introduction, a table of record prices and a chart, because a map is an
ordinary page and can say why the tour is worth your time.

Making another tour costs you one more file. You copy nothing, and you
move nothing.

# What a second path is good for

You probably have no paintings to hang. But you may well have readers who
come with different questions.

- **The new colleague and the old hand.** One needs ten pages in the right
  order for the first week. The other needs the whole folder and a search.
- **One text for several audiences.** The documentation of the OKF Viewer
  does this. Its maps for a quick start, for users and for admins run over
  the same pages, and each topic is described only once.
- **The same list, sorted by another question.** The software list from
  [part 3](okf-as-a-contract.md) has a map by task and one by owner.
- **Permission to leave things out.** A table of contents has to be
  complete. A map may skip a hundred pages, and a beginner will thank you.
- **A path for an AI agent.** An agent that connects to the viewer can ask
  for the maps of a bundle and gets the order a person has thought about.

# Read the whole tour in one go

Clicking from page to page is fine for a tour with breaks. Sometimes you
would rather sit down and read.

**Read as one text** opens a map in the reader. The whole tour is now a
single page. At first you see only its outline. A click on a title unfolds
the page right there, and **Open all** turns the outline into one long text.
Badges, comments and details stay out of the way.

![The map History of Painting in the reader, with Mona Lisa unfolded and the buttons Download as e-book and Save as PDF at the top](images/gallery-reader.png)

The reader works for the ordinary table of contents too. But then you read
the floor plan. With a map, you read a story.

# Take the tour home

At the top of the reader are two more buttons. With them a map turns out to
be a small book that has not been printed yet.

**Download as e-book** hands you the tour as an EPUB file with its
pictures, a cover and a table of contents. Apple Books and most e-readers
open it, and a Kindle takes it through Send to Kindle. The history of
painting is then with you on a train without a network.

**Save as PDF** lays the tour out in real pages, with a title page and page
numbers in the contents. You choose the paper, the margins and the size of
the type. If you want to bind it, you can have left and right pages. The
money tour fills 91 pages of A4.

![The map Paintings as Investments laid out in pages for a PDF, with page numbers in its contents](images/gallery-pdf.png)

Nobody sat down to make these books. Someone wrote pages for a website and
put some of them in a good order. The [details on maps](details/maps.md)
say more about both formats.

# What is open

Maps are my own [extension](glossary.md#extension) and not part of OKF.
Another tool shows a map as what it is, a page with a list of links. The
links work there, but **Previous** and **Next** will not follow them.

A map does not grow by itself. If the gallery gets a new Vermeer, someone
has to decide where it belongs on the tour. That is work, and it is also
the point.

An e-book and a PDF are copies. They do not follow later changes, so the
first page of each names the day it was made and leads back to the current
map.

# Thank you for reading

Thank you for walking along through part 4. If you try only one thing, take
a folder you know well and pick the seven pages you would show a friend, in
the order you would show them. You have just written your first map.

So far I have talked about readers as if they were all the same and all
welcome everywhere. But a private vault is not a public museum. Some rooms
need a door. And where does a visitor leave a note that says "This date is
wrong"? In [part 5](roles-and-visibility.md) the library gets doors, keys
and a way for readers to talk back, right at the paragraph they mean.
