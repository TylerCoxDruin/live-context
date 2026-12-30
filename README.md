<h1 align="center">Live Context</h1>

<p align="center">
A free widget for iPhone and iPad that shows what you need right now.<br>
Home Screen and Lock Screen. No account, no ads, no tracking.
</p>

<p align="center">
<a href="https://github.com/TylerCoxDruin/live-context/releases/latest/download/LiveContext.scriptable"><b>Download</b></a> &nbsp;·&nbsp;
<a href="#install">Install</a> &nbsp;·&nbsp;
<a href="#looks">Looks</a> &nbsp;·&nbsp;
<a href="ADVANCED.md">Advanced guide</a>
</p>

![Live Context on three iPhones](images/hero.jpg)

Most of the time it's just the date and the weather. When something comes up, it shows that too. Lunch in 40 minutes, rain on the way, a reminder that's due or a low battery. When it's over, it goes back to the date and weather.

## Install

1. Get [Scriptable](https://apps.apple.com/us/app/scriptable/id1405459188) from the App Store. It's free.
2. On your iPhone or iPad, download [Live Context](https://github.com/TylerCoxDruin/live-context/releases/latest/download/LiveContext.scriptable), open the file and add it to Scriptable.
3. Tap Live Context and follow the steps. It shows you how to add the widget at the end.

If the file won't open, save [Live Context.js](Live%20Context.js) to the Scriptable folder in iCloud Drive instead.

<details>
<summary><b>Updating from the first version</b></summary>
<br>

Replace the old script with this one and keep the name `Live Context`. Your settings and your look stay the same.

To try the new look, go to **Edit Settings → Layout** and pick **Minimal**. Then turn on **See-Through Background** under **Background**.

You don't need a weather key anymore, and the three helper scripts are built in now.

</details>

## Looks

Run the script and tap **Edit Settings** to change how it looks.

| Look | What you get |
|:--|:--|
| **Minimal** | The date and weather, plus one thing when it needs you. This is the default. |
| **Glance** | What's next on the left and the weather on the right. |
| **Classic** | A different card for each kind of news. |

![The Glance look](images/glance.jpg)

Your wallpaper shows through the widget on iOS 27.2 or later. iOS also adds a shiny rim around it. You can hide most of that on the medium widget with **Background → Hide Glass Edge**. I made that part on an iPhone Duo, so it may not line up as well on other phones.

## Lock Screen

The line above the time and the circle always show different things, and they change through the day.

![Live Context on the Lock Screen](images/lock-screen.jpg)

There's a wider one too, with more detail.

![The wide Lock Screen widget](images/lock-screen-details.jpg)

## iPad

![Live Context on iPad and iPhone](images/ipad.jpg)

## Good to know

**Region.** Units and dates follow your phone. Holidays and storm warnings are US only, and the text is in English.

**Refreshing.** iOS decides when widgets update, so it can be a few minutes behind.

**Privacy.** Your location goes to the weather services below. Addresses only get looked up if you turn on places or driving times. Everything else stays in the `Live Context` folder in Scriptable. If you share this with someone, send them the script and not that folder.

**Doing more.** Health data, Shortcuts and photo backgrounds are in the [advanced guide](ADVANCED.md).

## Credits

| Used for | From |
|:--|:--|
| Weather and air quality | [Open-Meteo](https://open-meteo.com), CC BY 4.0, free for non-commercial use |
| US storm warnings | [National Weather Service](https://www.weather.gov) |
| Addresses, if turned on | [OpenStreetMap](https://www.openstreetmap.org/copyright) |
| Driving times, if turned on | [OSRM](https://project-osrm.org) |
| Stock prices, if turned on | Yahoo Finance |
| Weather with your own key | [OpenWeatherMap](https://openweathermap.org) |
| Parts of the photo background tool | [Widget Blur](https://github.com/mzeryck/Widget-Blur) by Maxwell Zeryck, MIT License |

The pictures are mockups with sample data, and Hide Glass Edge is turned on in them.

## License

[MIT](LICENSE). Use it, change it and share it, just keep the notice. The license covers the script, not the wallpapers or app icons in the pictures.
