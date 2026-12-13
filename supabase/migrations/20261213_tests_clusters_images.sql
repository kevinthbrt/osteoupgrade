-- Image illustrative des tests orthopédiques et des clusters, à la place ou en
-- plus de la vidéo. Les clusters reçoivent aussi une vidéo, qu'ils n'avaient pas.
-- Les fichiers sont stockés sur Vercel Blob (route /api/tests/image-upload) ;
-- une URL d'image externe reste acceptée.

alter table public.orthopedic_tests
  add column if not exists image_url text;

alter table public.orthopedic_test_clusters
  add column if not exists image_url text,
  add column if not exists video_url text;

comment on column public.orthopedic_tests.image_url is 'Image illustrative du test (Vercel Blob ou URL externe), en complément ou à la place de la vidéo';
comment on column public.orthopedic_test_clusters.image_url is 'Image illustrative du cluster (Vercel Blob ou URL externe)';
comment on column public.orthopedic_test_clusters.video_url is 'Vidéo YouTube du cluster';
