# WhatsApp flow

How a visitor gets from the website into a chat with Julian, and what to set up in
the WhatsApp Business app so the first reply feels personal.

## On the website

`components/features/whatsapp/WhatsAppWidget.tsx` (mounted in `app/[locale]/layout.tsx`)

1. A round river-green button sits bottom-right on every page. It appears once the
   cookie banner has been answered (both use the bottom edge).
2. Tapping it opens a welcome card: Julian's portrait next to one line (*"Hola! Lass
   uns Deine nächste Reise in meine Heimat planen."*) and one **Chat starten** button.
3. The button opens WhatsApp with a general opening line already typed, the same on
   every page: *"Hi! Ich würde gerne mehr über eure Raderlebnisse in Kolumbien
   erfahren. 🚲⛰️🍃"*

Everything is in the visitor's language (`whatsapp` namespace in `messages/*.json`).
The number lives in `lib/contact.ts` (`WHATSAPP_NUMBER`). The contact page uses it too.

**PostHog events:** `whatsapp_widget_opened { path }` and
`whatsapp_chat_started { path }`. Compare the two to see
how many people open the card and then actually start a chat.

**Privacy:** the `datenschutz` page has a WhatsApp section. No data goes to Meta until
the visitor taps the button. *Have the lawyer check this text along with the AGB.*

## In the WhatsApp Business app

Settings → Business tools. These replies are written by hand in the sendero voice.
Replace anything in `[brackets]` with real figures before saving.

### Greeting message
*Send to: everyone who writes for the first time, or after 14 days without contact.*
WhatsApp allows only one greeting and can't pick a language by phone number, so it
comes in German first (for DACH numbers) and English underneath (for everyone else).
The question at the end gets the conversation going while they wait for a reply:

> Hola! 🌿 Julian hier, von sendero bike trails. Danke für Deine Nachricht – ich
> antworte Dir persönlich. Erzähl mir gern schon mal, wann Du ungefähr reisen möchtest.
>
> Hola! 🌿 Julian here, from sendero bike trails. Thanks for your message – I'll reply
> personally. Feel free to tell me roughly when you'd like to travel.

A greeting picked by country code (+49/+43/+41/+423 → German, everything else →
English) would need the WhatsApp Cloud API with coexistence and a webhook on the site.
Not built; worth it only once there are many chats.

### Away message
*Send: outside your business hours (set the schedule that fits Berlin + Colombia).*

> Hola! Gerade bin ich wohl draußen in den Bergen 🚲 Deine Nachricht ist angekommen –
> ich antworte Dir persönlich, sobald ich zurück bin.
>
> Hola! I'm probably out in the mountains right now 🚲 Your message got through – I'll
> reply personally as soon as I'm back.

### Quick replies
Type `/` in a chat to insert them. Keep one per language.

| shortcut | language | text |
|---|---|---|
| `/reise` | DE | Wie schön, dass Du mitkommen willst! Die nächste Reise: [Termine], 9 Tage, kleine Gruppe von [x–y] Personen. Alles in Ruhe findest Du hier: senderobiketrails.com/de/anfragen – oder erzähl mir einfach hier, wann Du Zeit hast und wie viel Du fährst. |
| `/trip` | EN | So glad you want to come along! Next trip: [dates], 9 days, a small group of [x–y]. The details are here: senderobiketrails.com/en/anfragen – or just tell me here when you're free and how much you ride. |
| `/viaje` | ES | ¡Qué chévere que quieras venir! Próximo viaje: [fechas], 9 días, grupo pequeño de [x–y] personas. Los detalles están aquí: senderobiketrails.com/es/anfragen – o cuéntame por aquí cuándo tienes tiempo y cuánto montas. |
| `/level` | DE/EN/ES | The three riding levels as on the /anfragen page ("LevelInfo"), with real km and elevation per day: [km / hm]. |
| `/preise` | DE/EN/ES | Price per person [€], what's included [list] and what isn't [list]. Real figures only. |

### Labels
Sort every new chat as soon as you read it:

- **Website**: opened with the website's line ("Hi! Ich würde gerne mehr über eure
  Raderlebnisse in Kolumbien erfahren. 🚲⛰️🍃" or its EN/ES version)
- **Reiseanfrage / Trip request**: once it's clear they want to come along
- **Angebot gesendet / Offer sent**
- **Gebucht / Booked**

Every chat from the website starts with the same line, so you can spot them at a
glance. Whether it's a question or a trip request becomes clear in the first reply.

## Changing things

- **Different number:** edit `WHATSAPP_NUMBER` in `lib/contact.ts`.
- **Copy:** `whatsapp.card.*` (welcome card) and `whatsapp.message.opening` (pre-typed text).
  Write each language with the same intent, not word for word.
