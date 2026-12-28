---
name: docker-prune
description: Stops every running container, then prunes all stopped containers, unused networks, all unreferenced images, the build cache and unused anonymous volumes. Named volumes and their data are kept. Runs unattended with no confirmation prompt. Run it with "/docker-prune".
disable-model-invocation: true
---

# Docker prune all

Stop every container, then remove all unused Docker objects except named volumes in one
unattended pass.

## What it does

Runs, in order:

```
docker stop $(docker ps -q)
docker system prune -a -f --volumes
```

1. `docker stop $(docker ps -q)` — stop every running container so it becomes
   prune-eligible. With no containers running, `docker ps -q` is empty and `docker stop`
   is a no-op.
2. `docker system prune -a -f --volumes` — remove what is unused:
   - all stopped containers (i.e. all of them, after step 1),
   - all networks not used by a container,
   - all images without an associated container (`-a` — every unreferenced image),
   - all build cache,
   - all unused **anonymous** volumes (`--volumes`). Named volumes survive,
   - `-f` skips Docker's interactive confirmation.

## ⚠️ Destructive — runs without confirmation

This **permanently deletes** every object above, including the data in anonymous volumes,
which is unrecoverable. Because all containers are stopped first, every container, image
and network is eligible.

**This covers the whole machine, not one project.** Any local database or identity server
without a named volume loses its data, in every project, because that data goes with the
containers and anonymous volumes.

Named volumes and their data are kept. This skill does not remove
them; `docker volume prune --all` is the command that would.

This skill does **not** prompt. Invoking it is the confirmation.

## Run it

Execute both commands from any directory. Report what was reclaimed (Docker prints
"Total reclaimed space"). If the Docker daemon is unreachable, surface the error rather
than retrying.
