---
"@verstat/ui": patch
---

The documents of the components say where a photo is cut and where a long text ends in an ellipsis.

**What changes.** Only the documents; the components work as before. They now say that `Card.Media` cuts a photo to its height and isn't for a picture that has to be seen whole; and that a text too long for its one line ends in an ellipsis in the title and the subtitle of `Card.Header`, in an option and in the value of `Select`, in the names of the navigation, in the header of a column of `Table`, and in the header of a group of `VirtualList`.

**Where to find it.** `Card.Media` with a logo, a diagram or a scan of a document in it: search for `Card.Media`. Long names in the places above.

**What to do.** Nothing is required. A picture that has to be seen whole goes from `Card.Media` into `Card.Content`, as an `<img>` of the application: `node_modules/@verstat/ui/docs/components/card.md`.

**How to check.** Nothing, unless a picture was moved: then look at the card in the browser, on a phone and on a wide screen.
