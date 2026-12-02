# Changelog

## 1.0.1
- **Zooming to tap the right thing.** Double-tap a spot to zoom in, and again to zoom back out. When a tap could mean
  several covers close together, Redact zooms in on that spot instead of guessing ("Zoomed in so you can pick the
  right one"). With a finger, a tap with the Tap tool takes a moment to act, in case it is a double-tap; a mouse click
  acts straight away. The hints under the picture now start with zooming in.
- **Nothing to cover? The original picture is kept.** When a still picture has no covers, no new picture is made: the
  hidden data is cut out of the original file and the picture itself is kept byte for byte (no loss of quality, the
  same kind of file), with a clear note saying so. The cleaned file must show exactly the same pixels as the original;
  if it doesn't, and for animated pictures or pictures with see-through parts, a new picture is made as before. The
  same checks run as for any other picture.
- **LINE's built-in browser:** pictures can't be saved or shared there, so Redact now shows a note with a button that
  opens it in the phone's own browser.
- Android: each share uses a folder of its own, so an app that received an earlier picture can't read a later one;
  Save and Share now handle one tap at a time.

## 1.0.0
First release of Redact: cover faces, number plates, house numbers, names, card and ID numbers, email addresses, phone
numbers, QR codes and barcodes in photos and screenshots, entirely on your device. The covers become part of the
picture: before a picture can be saved, the pixels under every cover are checked in the new file (away from the
blurred edges of JPEG covers), the picture is read again for anything left uncovered, and it is saved without hidden
data. These checks help, but look at every picture yourself before you share it. Web app at
redact.anonacondacodelab.com and an Android app with no internet permission. Reviewed privately and by CodeRabbit
before release. Everything in the test versions 0.1.0 and 0.2.0 is included, plus the Android download page.

## 0.2.0
- The editor (test build, not released). Redact now covers pictures and saves them:
  - Found automatically: faces, card numbers and IBANs (checked), Thai ID numbers (checked) and passport lines,
    email addresses, phone numbers, QR codes and barcodes (and the text printed with them), web addresses, long
    numbers, all other text. Text regions are read with Flatbed's text reader (English, French, Spanish, German, Thai),
    so railings and patterns taken for text are set apart as "Possible text".
  - The first time: choose what to cover straight away, with an option to remember the choice.
  - Covers: tap to remove or put back, drag the corners to resize, draw boxes, paint with the brush, undo and redo;
    zoom and move with two fingers or the mouse wheel. Black, white or colour from around; faces solid or as a mosaic
    (text always solid).
  - Find words: names, streets, plates and numbers found in every picture, allowing small reading errors. The list is
    kept for the session only; save it to a file and import it again.
  - Check and save: the covers are painted into the full-size picture and a new file is made from those pixels; it is
    checked pixel by pixel, looked at and read again, and checked for hidden data (Unmarked's cleaner) before it can be
    saved or shared. The re-check reports only what the editor never marked (not what was uncovered on purpose),
    outlines it in the editor and leads there with Show me.
- While the page loads (about 15 MB of detectors and languages): spectacles being polished, "Cleaning our redaction
  spectacles so we don't miss anything…", and a progress bar that follows the real download.
- CodeRabbit review fixes: a check that was overtaken by another can no longer show Save; licence texts of everything
  built in (now including Leptonica's) ship with the app (About → Licences, and licences.txt); the manual's steps keep
  their numbering in both builds; Import list is a real button and the Open buttons show keyboard focus; less memory in
  use while checking very large pictures.
- Security review fixes: the re-check counts a find as covered only when at least 80 % of it is under covers (a bar
  over the eyes no longer counts); saved pictures get plain names by default (`redacted-1.jpg`), with the original name
  as a setting; the face mosaic is coarser (about 5 blocks across) and its note says software can sometimes see through
  it.
- The check's warnings: Leave it accepts what was found as it is; Show me goes to it.
- Category buttons wrap (no sideways scrolling); changing a whole category says so, with Undo.
- Only a confirmed save marks a picture saved (a browser download may be cancelled where the page can't see it).
- Test APKs install as a separate app, "Redact (test)", with a fixed test key: each one updates the last.
- Browse files: pictures from any folder (Chrome on Android shows only the gallery for Open photos).
- Up to 20 pictures open at once; the Android app reads each picture only when its turn comes.
- Settings: what to cover, text languages, PNG or JPEG.

## 0.1.0
- Detection test build (not released): opens photos and screenshots and shows what Redact finds in them, all on the
  device: faces (YuNet), text regions such as signs, number plates, house numbers and the lines of a screenshot
  (PaddleOCR's PP-OCRv4 detector), and QR codes and barcodes (ZXing-C++). Outlines, or a preview of black covers and
  the face mosaic; a summary of counts and times to report back. Nothing is covered or saved yet.
