# Deploying the app with free tiers

The Vercel deployment serves the Vite frontend. The FastAPI API, PostgreSQL
database, and uploaded images need separate services. This setup uses Render
for the API and Supabase for the database and image storage.

Free-tier availability, quotas, and sleep behavior can change. Render's free
web service may sleep when idle; Supabase may pause inactive free projects.

## 1. Create Supabase resources

1. Create a Supabase project.
2. In **Project Settings → Database**, copy the connection-pooler URI and
   replace its password placeholder. Use the transaction pooler URI if direct
   connections are unavailable.
3. In **Storage**, create a bucket named `waste-images` and make it public.
4. Copy the project URL and the `service_role` key from **Project Settings →
   API**. Keep the service-role key secret; it is only for the backend.

## 2. Create the Render API service

1. In Render, create a Blueprint from this repository and select `render.yaml`.
2. When prompted, provide:
   - `DATABASE_URL`: the Supabase connection-pooler URI.
   - `SUPABASE_URL`: the Supabase project URL.
   - `SUPABASE_SERVICE_ROLE_KEY`: the Supabase service-role key.
   - `CORS_ORIGINS`: the exact Vercel site origin, such as
     `https://your-project.vercel.app` (no trailing slash).
3. Render generates `SECRET_KEY`. Do not replace it with a value committed to
   the repository.
4. Wait for the service to deploy. Open its `/` URL; it should return
   `{"message":"AI Waste Exchange API Running"}`.

The API creates the required tables on its first start. Existing local SQLite
data and local `backend/uploads` files are not copied automatically.

## 3. Connect Vercel to the API

1. In Vercel, open the frontend project and add `VITE_API_URL` with the
   Render service's base URL, for example `https://waste-management-api.onrender.com`.
2. Apply it to Production (and Preview if needed), then redeploy. Vite embeds
   this value at build time.
3. Register or log in. The Upload link is visible in the navigation; an
   unauthenticated visitor is sent to Login.

## Image classification

The current upload flow attaches a photo but does not classify it. A trained
classifier and an inference service are not included in this repository.
Photo storage is configured above; automatic classification requires a
separate model/service integration and should present predictions as
suggestions that users verify, not guaranteed exact identifications.

I checked the available waste-model options before wiring this in. The
[candidate model](https://huggingface.co/hmrizal/recycled_waste_classification)
does not currently list an Inference Provider, and its model card reports
80.2% accuracy on an undocumented image-folder dataset. Another
[public demo](https://huggingface.co/spaces/watersplash/waste-classification)
can fall back to an untrained base model if its fine-tuned model fails to load.
Neither is safe to present as a working classifier. A dependable classifier
requires a supported inference endpoint (which may have usage charges) or a
model trained and hosted for these waste categories.
