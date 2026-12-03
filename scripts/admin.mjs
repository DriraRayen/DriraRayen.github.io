import { createServer } from "node:http";
import { createHash, randomUUID } from "node:crypto";
import { promises as fs, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "src", "content");
const assetDirs = {
  certificates: path.join(root, "src", "assets", "certificates"),
  gallery: path.join(root, "src", "assets", "gallery"),
  projects: path.join(root, "src", "assets", "projects"),
};
const datasets = ["skills", "certificates", "projects", "timeline", "education", "internships"];
const projectIcons = new Set(["Brain", "CalendarDays", "CircuitBoard", "Film", "Filter", "HeartPulse", "Lock", "MessageSquare", "Network", "ShoppingCart"]);
const timelineIcons = new Set(["Calendar", "Briefcase", "GraduationCap", "Trophy", "Users", "Palette", "Flag"]);
const eventCategories = new Set(["ieee", "other"]);
const eventTopics = new Map([["security", "Security"], ["ai", "AI"]]);
const maxPhotoBytes = 5 * 1024 * 1024;
const maxPhotos = 6;
let writeQueue = Promise.resolve();

const page = `<!doctype html>
<html><head><meta charset="utf-8"><title>Portfolio Content Dashboard</title>
<style>
body{font:16px system-ui;max-width:1000px;margin:40px auto;padding:0 20px;background:#17130d;color:#f5d77b}
textarea{width:100%;min-height:520px;background:#211b12;color:#fff4c4;border:1px solid #9a792b;border-radius:6px;padding:12px;font:14px monospace}
button,select,input{padding:10px;margin:6px 6px 12px 0;border-radius:5px;border:1px solid #9a792b;background:#2c2314;color:#fff4c4}
button{cursor:pointer;background:#9a792b;color:#17130d;font-weight:bold}.hint{color:#c7b98e}#status{margin:12px 0}
.event-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}
#event-form label{display:grid;gap:5px}#event-form textarea{box-sizing:border-box;min-height:90px;padding:10px;font:inherit}
#event-form input,#event-form select{margin:0;min-width:0}#event-form .event-actions{margin-top:14px}
#event-form .event-topics{margin:12px 0;border:1px solid #9a792b;border-radius:5px}#event-form .event-topics label{display:inline-flex;align-items:center;margin-right:16px}
#event-preview{border:1px solid #9a792b;border-radius:6px;padding:14px;margin:12px 0;overflow-wrap:anywhere}
#event-preview-photos{display:flex;gap:8px;flex-wrap:wrap}#event-preview-photos img{width:110px;aspect-ratio:4/3;object-fit:cover}
</style></head><body>
<h1>Portfolio Content Dashboard</h1>
<p class="hint">Save and preview locally. Push your changes to <code>main</code> to publish them through GitHub Pages.</p>
<h2>Add a Timeline event</h2>
<form id="event-form">
  <div class="event-fields">
    <label>Event title<input name="title" required maxlength="120"></label>
    <label>Event date<input name="date" type="date" required></label>
    <label>Category<select name="category"><option value="other">General event</option><option value="ieee">IEEE event</option></select></label>
    <label>Team (optional)<input name="team" maxlength="120"></label>
    <label>Result (optional)<input name="result" maxlength="140"></label>
    <label>Tags (optional, comma-separated)<input name="details" maxlength="240" placeholder="Competition, 2nd place"></label>
  </div>
  <fieldset class="event-topics"><legend>Topics (optional)</legend>${[...eventTopics].map(([value, label]) => `<label><input type="checkbox" name="topics" value="${value}"> ${label}</label>`).join("")}</fieldset>
  <label>Short summary<textarea name="description" required maxlength="800" rows="3"></textarea></label>
  <label>Photos (optional)<input name="photos" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple aria-describedby="event-photo-hint"></label>
  <small id="event-photo-hint" class="hint">Up to ${maxPhotos} photos at 5 MB each. The first photo is the mobile cover.</small>
  <div class="event-actions"><button type="button" id="preview-event">Preview event</button><button type="submit">Save event</button></div>
  <p id="event-status" role="status"></p>
</form>
<article id="event-preview" hidden aria-label="Event preview">
  <h3 id="event-preview-title"></h3><p id="event-preview-meta" class="hint"></p>
  <p id="event-preview-result"></p><p id="event-preview-summary"></p><p id="event-preview-tags"></p>
  <div id="event-preview-photos"></div>
</article>
<hr><h2>Content JSON editor</h2>
<label>Content section <select id="dataset">${datasets.map((name) => `<option>${name}</option>`).join("")}</select></label>
<textarea id="editor" spellcheck="false"></textarea><br><button id="save">Save JSON</button>
<hr><h2>Upload an image</h2>
<p class="hint">Certificate images go into the certificate folder. Gallery images can use an event folder name such as <code>nuit-2026</code>.</p>
<select id="uploadType"><option value="gallery">General gallery</option><option value="ieee">IEEE activities</option><option value="certificates">Certificate</option></select><input id="upload" type="file" accept="image/*"><input id="folder" placeholder="Event or year folder (optional)"><button id="uploadButton">Upload image</button>
<div id="status"></div>
<script>
const dataset=document.querySelector('#dataset'), editor=document.querySelector('#editor'), status=document.querySelector('#status');
let revision, savedEditor;
async function load(){const res=await fetch('/api/content/'+dataset.value);revision=res.headers.get('etag');savedEditor=JSON.stringify(await res.json(),null,2);editor.value=savedEditor}
dataset.onchange=load;
document.querySelector('#save').onclick=async()=>{try{const data=JSON.parse(editor.value);const headers={'content-type':'application/json'};if(revision)headers['if-match']=revision;const res=await fetch('/api/content/'+dataset.value,{method:'PUT',headers,body:JSON.stringify(data)});const result=await res.json();status.textContent=res.ok?'Saved successfully.':result.error;if(res.ok){revision=res.headers.get('etag');savedEditor=editor.value}}catch(error){status.textContent='Save failed: '+error.message}};
document.querySelector('#uploadButton').onclick=async()=>{const file=document.querySelector('#upload').files[0];if(!file){status.textContent='Choose an image first.';return}const body=await file.arrayBuffer();const type=document.querySelector('#uploadType').value;const folderName=document.querySelector('#folder').value||'general';const folder=type==='certificates'?'certificates':(type+'/'+folderName);const res=await fetch('/api/upload?folder='+encodeURIComponent(folder)+'&name='+encodeURIComponent(file.name),{method:'POST',body});status.textContent=res.ok?'Image uploaded successfully.':'Upload failed: '+await res.text()};

const eventForm=document.querySelector('#event-form');
const eventStatus=document.querySelector('#event-status');
const eventPreview=document.querySelector('#event-preview');
let photoURLs=[];
function updatePreview(){
  const fields=new FormData(eventForm);
  const date=fields.get('date');
  const dateLabel=date?new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date)):'';
  document.querySelector('#event-preview-title').textContent=fields.get('title')||'Untitled event';
  const topics=Array.from(eventForm.querySelectorAll('input[name="topics"]:checked'),input=>input.parentElement.textContent.trim());
  document.querySelector('#event-preview-meta').textContent=[dateLabel,fields.get('category')==='ieee'?'IEEE event':'',...topics,fields.get('team')].filter(Boolean).join(' · ');
  document.querySelector('#event-preview-result').textContent=fields.get('result');
  document.querySelector('#event-preview-summary').textContent=fields.get('description');
  document.querySelector('#event-preview-tags').textContent=fields.get('details');
  photoURLs.forEach(url=>URL.revokeObjectURL(url));
  photoURLs=[];
  const previews=Array.from(eventForm.elements.photos.files).slice(0,${maxPhotos}).map(file=>{
    const image=document.createElement('img');
    image.src=URL.createObjectURL(file);
    image.alt=file.name;
    photoURLs.push(image.src);
    return image;
  });
  document.querySelector('#event-preview-photos').replaceChildren(...previews);
}
document.querySelector('#preview-event').onclick=()=>{updatePreview();eventPreview.hidden=false};
eventForm.addEventListener('input',()=>{if(!eventPreview.hidden)updatePreview()});
eventForm.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=eventForm.querySelector('button[type=submit]');
  const photos=eventForm.elements.photos.files;
  if(photos.length>${maxPhotos}||Array.from(photos).some(photo=>photo.size>${maxPhotoBytes})){
    eventStatus.textContent='Choose at most ${maxPhotos} photos, each 5 MB or smaller.';
    return;
  }
  button.disabled=true;
  eventStatus.textContent='Saving event…';
  try{
    const response=await fetch('/api/events',{method:'POST',body:new FormData(eventForm)});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error);
    eventStatus.textContent='Saved “'+result.event.title+'” to the Timeline.';
    eventForm.reset();
    if(!eventPreview.hidden)updatePreview();
    eventPreview.hidden=true;
    if(dataset.value==='timeline'&&editor.value===savedEditor){try{await load()}catch{}}
  }catch(error){eventStatus.textContent='Could not save the event: '+error.message}
  finally{button.disabled=false}
});
load();
</script></body></html>`;

function jsonResponse(response, status, data, headers = {}) {
  response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", ...headers });
  response.end(JSON.stringify(data));
}

function isEventDate(date) {
  if (typeof date !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

function requireStrings(item, fields, label) {
  if (!item || typeof item !== "object" || fields.some((field) => typeof item[field] !== "string" || !item[field].trim())) {
    throw new Error(`${label} contains an item with missing text fields.`);
  }
}

function validateContent(dataset, value) {
  if (!Array.isArray(value)) throw new Error(`${dataset} must be a JSON array.`);
  value.forEach((item, index) => {
    const label = `${dataset}[${index}]`;
    if (dataset === "skills") {
      requireStrings(item, ["title", "rune", "description"], label);
      if (!Array.isArray(item.skills) || item.skills.some((skill) => typeof skill !== "string")) throw new Error(`${label}.skills must be an array of strings.`);
    } else if (dataset === "certificates") {
      requireStrings(item, ["image", "title", "issuer", "date", "description"], label);
      if (!/^[\w .-]+\.(jpe?g|png|gif|webp)$/i.test(item.image) || !existsSync(path.join(assetDirs.certificates, item.image))) throw new Error(`${label}.image must reference an existing certificate image.`);
      if (!Array.isArray(item.skills) || item.skills.some((skill) => typeof skill !== "string")) throw new Error(`${label}.skills must be an array of strings.`);
    } else if (dataset === "projects") {
      requireStrings(item, ["icon", "title", "description", "year", "category"], label);
      if (!projectIcons.has(item.icon) || !Array.isArray(item.technologies) || item.technologies.some((tech) => typeof tech !== "string")) throw new Error(`${label} has an invalid icon or technologies list.`);
      if (item.screenshots !== undefined) {
        if (!Array.isArray(item.screenshots)) throw new Error(`${label}.screenshots must be an array.`);
        item.screenshots.forEach((screenshot) => {
          requireStrings(screenshot, ["image", "alt"], `${label}.screenshots`);
          if (!/^[\w .-]+\.(jpe?g|png|webp)$/i.test(screenshot.image) || !existsSync(path.join(assetDirs.projects, screenshot.image))) {
            throw new Error(`${label}.screenshots must reference existing project images.`);
          }
        });
      }
    } else if (dataset === "timeline") {
      requireStrings(item, ["year", "title", "type", "icon", "description", "eventKey"], label);
      if (!timelineIcons.has(item.icon)) throw new Error(`${label}.icon is not supported.`);
      if (!Array.isArray(item.details) || item.details.some((detail) => typeof detail !== "string")) throw new Error(`${label}.details must be an array of strings.`);
      if (item.category !== undefined && !eventCategories.has(item.category)) throw new Error(`${label}.category must be ieee or other.`);
      if (item.topics !== undefined && (!Array.isArray(item.topics) || item.topics.some((topic) => !eventTopics.has(topic)) || new Set(item.topics).size !== item.topics.length)) throw new Error(`${label}.topics must contain unique Security or AI topics.`);
      if (item.date !== undefined && (!isEventDate(item.date) || item.date.slice(0, 4) !== item.year)) throw new Error(`${label}.date must be a valid date in ${item.year}.`);
      if (item.result !== undefined && typeof item.result !== "string") throw new Error(`${label}.result must be text.`);
    } else if (dataset === "education") {
      requireStrings(item, ["title", "institution", "location", "status", "period", "description"], label);
      if (!Array.isArray(item.tags) || item.tags.some((tag) => typeof tag !== "string")) throw new Error(`${label}.tags must be an array of strings.`);
    } else if (dataset === "internships") {
      requireStrings(item, ["title", "company", "period", "location", "description"], label);
      if (!Array.isArray(item.skills) || item.skills.some((skill) => typeof skill !== "string")) throw new Error(`${label}.skills must be an array of strings.`);
    }
  });
}

async function readBody(request, limit) {
  if (Number(request.headers["content-length"]) > limit) throw new Error("The upload is too large.");
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > limit) throw new Error("The upload is too large.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function serializeWrite(operation) {
  const pending = writeQueue.then(operation);
  writeQueue = pending.catch(() => undefined);
  return pending;
}

function revisionOf(text) {
  return `"${createHash("sha256").update(text).digest("hex")}"`;
}

async function writeContent(file, value) {
  const text = `${JSON.stringify(value, null, 2)}\n`;
  const tempFile = `${file}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(tempFile, text, { encoding: "utf8", flag: "wx" });
    await fs.rename(tempFile, file);
  } finally {
    await fs.rm(tempFile, { force: true });
  }
  return revisionOf(text);
}

function eventPhotoExtension(bytes) {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6))) return "gif";
  return undefined;
}

async function readEventForm(request) {
  const contentType = request.headers["content-type"] || "";
  if (!contentType.startsWith("multipart/form-data;")) throw new Error("Use the event form to submit this request.");
  const body = await readBody(request, maxPhotos * maxPhotoBytes + 64 * 1024);
  const form = await new Response(body, { headers: { "content-type": contentType } }).formData();
  const field = (name, maxLength) => {
    const value = form.get(name);
    if (value === null) return "";
    if (typeof value !== "string" || value.length > maxLength) throw new Error(`Invalid ${name}.`);
    return value.trim();
  };

  const title = field("title", 120);
  const date = field("date", 10);
  const category = field("category", 5);
  const description = field("description", 800);
  if (!title || !description) throw new Error("Enter the event title and a short summary.");
  if (!isEventDate(date)) throw new Error("Enter a valid event date.");
  if (!eventCategories.has(category)) throw new Error("Choose an event category.");

  const topics = [...new Set(form.getAll("topics"))];
  if (topics.some((topic) => !eventTopics.has(topic))) throw new Error("Choose Security or AI for event topics.");
  const details = field("details", 240).split(",").map((tag) => tag.trim()).filter(Boolean);
  const team = field("team", 120);
  const result = field("result", 140);
  const slug = title.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 60).replace(/^-+|-+$/g, "");
  const event = {
    year: date.slice(0, 4), date, title, category, team, type: "event",
    icon: category === "ieee" ? "Trophy" : "Calendar",
    description, ...(result && { result }), details, ...(topics.length && { topics }), eventKey: `${slug || "event"}-${date}`,
  };

  const uploads = form.getAll("photos").filter((photo) => typeof photo === "string" || photo.name);
  if (uploads.length > maxPhotos) throw new Error(`Choose at most ${maxPhotos} photos.`);
  const photos = [];
  for (const upload of uploads) {
    if (typeof upload === "string" || upload.size > maxPhotoBytes) throw new Error("Each photo must be 5 MB or smaller.");
    const bytes = Buffer.from(await upload.arrayBuffer());
    const extension = eventPhotoExtension(bytes);
    if (!extension) throw new Error("Photos must be JPEG, PNG, WebP, or GIF images.");
    photos.push({ bytes, name: `${String(photos.length + 1).padStart(2, "0")}.${extension}` });
  }
  return { event, photos };
}

async function saveEvent({ event, photos }) {
  const file = path.join(contentDir, "timeline.json");
  const events = JSON.parse(await fs.readFile(file, "utf8"));
  const galleryFolder = path.join(assetDirs.gallery, event.eventKey);
  if (events.some((existing) => existing.eventKey === event.eventKey) || existsSync(galleryFolder)) {
    throw new Error("An event with this title and date already exists.");
  }
  const updated = [...events, event];
  validateContent("timeline", updated);

  let photoFolder;
  let saved = false;
  try {
    if (photos.length) {
      await fs.mkdir(assetDirs.gallery, { recursive: true });
      photoFolder = await fs.mkdtemp(path.join(path.dirname(assetDirs.gallery), ".event-upload-"));
      for (const photo of photos) {
        await fs.writeFile(path.join(photoFolder, photo.name), photo.bytes, { flag: "wx" });
      }
      await fs.rename(photoFolder, galleryFolder);
      photoFolder = galleryFolder;
    }
    await writeContent(file, updated);
    saved = true;
  } finally {
    if (!saved && photoFolder) {
      for (const photo of photos) await fs.rm(path.join(photoFolder, photo.name), { force: true });
      await fs.rmdir(photoFolder);
    }
  }
}

const server = createServer(async (request, response) => {
  try {
    const host = request.headers.host;
    if (!["127.0.0.1:4173", "localhost:4173"].includes(host) ||
      (request.headers.origin && request.headers.origin !== `http://${host}`)) {
      jsonResponse(response, 403, { error: "Open the dashboard on localhost." });
      return;
    }
    const url = new URL(request.url, "http://localhost");
    if (request.method === "GET" && url.pathname === "/") {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(page);
      return;
    }
    if (request.method === "POST" && url.pathname === "/api/events") {
      const submission = await readEventForm(request);
      await serializeWrite(() => saveEvent(submission));
      jsonResponse(response, 201, { event: submission.event });
      return;
    }
    const match = url.pathname.match(/^\/api\/content\/([a-z]+)$/);
    if (match && datasets.includes(match[1])) {
      const file = path.join(contentDir, `${match[1]}.json`);
      if (request.method === "GET") {
        const text = await fs.readFile(file, "utf8");
        jsonResponse(response, 200, JSON.parse(text), { etag: revisionOf(text) });
        return;
      }
      if (request.method === "PUT") {
        const parsed = JSON.parse((await readBody(request, 2 * 1024 * 1024)).toString("utf8"));
        validateContent(match[1], parsed);
        const revision = await serializeWrite(async () => {
          const previous = await fs.readFile(file, "utf8");
          if (request.headers["if-match"] && request.headers["if-match"] !== revisionOf(previous)) return null;
          await fs.copyFile(file, `${file}.${Date.now()}.bak`);
          return writeContent(file, parsed);
        });
        if (revision === null) {
          jsonResponse(response, 412, { error: "Content changed since you opened it. Reload the editor before saving again." });
          return;
        }
        jsonResponse(response, 200, { ok: true }, { etag: revision });
        return;
      }
    }
    if (request.method === "POST" && url.pathname === "/api/upload") {
      const folder = url.searchParams.get("folder") || "";
      const name = path.basename(url.searchParams.get("name") || "");
      if (folder.startsWith("ieee/") && !/^ieee\/\d{4}$/.test(folder)) {
        jsonResponse(response, 400, { error: "IEEE uploads must use a four-digit year folder." });
        return;
      }
      if (!/^(gallery|ieee)\/[-\w]+$/.test(folder) && folder !== "certificates") {
        jsonResponse(response, 400, { error: "Invalid asset folder." });
        return;
      }
      if (!name || !/^[-\w. ]+$/.test(name) || !/\.(jpe?g|png|gif|webp)$/i.test(name)) {
        jsonResponse(response, 400, { error: "Only safe image filenames are allowed." });
        return;
      }
      const destination = path.resolve(root, "src", "assets", folder, name);
      if (!destination.startsWith(path.resolve(root, "src", "assets") + path.sep)) {
        jsonResponse(response, 400, { error: "Invalid upload path." });
        return;
      }
      await fs.mkdir(path.dirname(destination), { recursive: true });
      const image = await readBody(request, maxPhotoBytes);
      await fs.writeFile(destination, image);
      jsonResponse(response, 200, { ok: true, file: destination });
      return;
    }
    response.writeHead(404);
    response.end("Not found");
  } catch (error) {
    jsonResponse(response, 400, { error: error.message });
  }
});

server.listen(4173, "127.0.0.1", () => {
  console.log("Portfolio dashboard running at http://127.0.0.1:4173");
});
