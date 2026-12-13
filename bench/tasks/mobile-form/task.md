guild: design-ui (hard, rendered check)
Build `index.html` (self-contained, no external requests): a booking form for a hair salon that is checked in a real browser at 390x844.
- fields: name (required), phone (required, `type="tel"`), service (a `<select>` with the services in `services.json`, showing price),
  date (required, `type="date"`, not before today), and a submit button "Book appointment"
- every field has a visible `<label>` bound to it; tapping a label focuses its field
- on submit with empty required fields: no navigation, each invalid field gets `aria-invalid="true"` and an error message element linked
  with `aria-describedby`, and focus moves to the first invalid field
- on a valid submit: the form is replaced by a confirmation that repeats the service name, date and price (no network call)
- at 390px: no horizontal scroll, every input and the button at least 44px tall, base font at least 16px, visible keyboard focus
