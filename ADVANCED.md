# Advanced guide

You don't need any of this to use the widget. The [README](README.md) covers the basics.

[One widget, different settings](#one-widget-different-settings) · [Cards](#cards) · [Shortcuts](#shortcuts) · [Photo background](#photo-background) · [Something not showing](#something-not-showing) · [Changing the script](#changing-the-script)

## One widget, different settings
Long-press the widget, tap **Edit Widget**, and type one of these as its **Parameter**:

| Parameter | What it does |
|---|---|
| `minimal`, `glance` or `classic` | A different look for this widget. Add a text color if you like: `minimal dark`, `minimal auto` |
| `2` or `3` | On the Lock Screen, shows the second or third thing, so your circles don't match |
| `{"pin": "battery"}` | Always shows one card. When that card has nothing to show, the usual order takes over |
| `{"weather": {"units": "metric"}}` | Changes any setting for this widget only |

These are the card names for `pin`: `event`, `reminders`, `weather`, `rain-later`, `battery`, `air-quality`, `uv`, `sunset`, `commute`, `holiday`, `birthdays`, `steps`, `sleep`, `activity`, `stocks`, `now-playing`.

## Cards
**Edit Settings → Cards** lists everything the widget can show. Turn cards on or off, and move the ones you care about up. To hide one for a few hours, run the script and pick **Hide a Card…**.

## Shortcuts
Scriptable can't read Health, your alarms or what's playing. A Shortcut can, and it can send that to the widget.

1. Get the data in a Shortcut.
2. Add a **Dictionary** with a `type` and the fields below.
3. Pass it to **Run Script** (Scriptable), with the script set to `Live Context`.
4. Turn on the matching card or connection in **Edit Settings**.

| What | Dictionary |
|---|---|
| Steps | `{"type": "steps", "count": 8432}` |
| Sleep | `{"type": "sleep", "hours": 7.2}` (or `minutes`, or `seconds`) |
| Activity rings | `{"type": "activity", "exerciseMinutes": 32, "standHours": 9, "activeCalories": 410}` (at least one) |
| Now playing | `{"type": "nowPlaying", "title": "Song", "artist": "Artist"}` |
| Any message | `{"type": "message", "title": "Laundry done", "subtitle": "Dryer 2", "glyph": "washer"}` |
| Arrived | `{"type": "arrival", "place": "home"}` (`home`, `work` or `gym`), from an Arrive automation |
| Left | `{"type": "departure"}`, from a Leave automation |
| Focus on | `{"type": "focus", "name": "Sleep"}` (a sleep-like name turns on Wind Down) |
| Focus off | `{"type": "focusOff"}` |
| Next alarm | `{"type": "alarm", "timeISO": "…"}`, the date formatted as ISO 8601 |
| Apple's weather | `{"type": "weather", "tempF": 72, "condition": "Clouds"}` |
| Background picture | `{"type": "background", "imageBase64": "…", "variant": "light"}` (or `dark`) |

`glyph` is an SF Symbol name. A wrong one just shows a default icon.

For sleep, find **Sleep Analysis** samples from the last day where the value is **Asleep**, then add up their durations. If the number looks high, "In Bed" is probably being counted too.

If you used the Bridge script from the first version, your old Shortcuts still work as long as you keep `Live Context Bridge` in Scriptable. New ones should run `Live Context`.

## Photo background
This is for iOS versions before 27.2, or if you want a blurred look. Run the script and pick **More… → Create Background**. It asks for a screenshot of an empty Home Screen page, then cuts out the part behind your widget. If you move the widget, make a new one.

## Something not showing
Run the script and pick **More… → Run Diagnostics**. It checks your calendar, location and Shortcuts data and tells you what it found. **Check Permissions** asks for each permission again, one at a time.

## Changing the script
The file is split into `MARK:` sections. These are the parts you'll want.

| Name | What it does |
|:--|:--|
| `DEFAULT_SETTINGS` | Every setting and its default |
| `buildWidgetModel` | Picks which card wins. A new card goes here and in `DEFAULT_PRIORITY_ORDER` |
| `SETTINGS_PAGES` | The settings screen |
| `hasRenderBudget()` | iOS only gives a widget a few seconds. Check this before any new network call, and cache the result |
