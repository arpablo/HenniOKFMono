---
name: vps-deploy
description: Use when a change is on main and the OKF Viewer on a Hostinger VPS (Docker Manager project okf-bundle-viewer) should run it, or when the user asks which version the VPS runs.
---

# Updating the OKF Viewer on the VPS

The ground truth is `running/updates.md` and `installing/docker-manager.md`
of `manuals/okf-viewer-documentation` and
`.github/workflows/image.yml`. This skill names the steps an agent takes
with the Hostinger connector.

## How it fits together

- A push to `main` runs the workflow "Check". When it is green, "Image"
  builds the image, starts it once as a test and publishes it as
  `ghcr.io/arpablo/okf-bundle-viewer` with the tags `latest`, the short
  commit and the date.
- The VPS does **not** pull a new image by itself. It runs as the
  project `okf-bundle-viewer` in the Docker Manager of Hostinger. Find the
  id of the virtual machine with the operation `vps_docker_list` of the
  connector, or in the project memory. It is not written in this
  repository.
- Nothing goes to `main` without the user's go, and a go for the push is
  **not** a go for a restart of the VPS unless the user named both.

## Steps

1. **Check the image.** Compare the head of `main` with the last run of
   "Image":

   ```bash
   gh api repos/arpablo/HenniOKFMono/commits/main --jq .sha
   gh api 'repos/arpablo/HenniOKFMono/actions/workflows/image.yml/runs?branch=main&per_page=3' \
     --jq '.workflow_runs[] | {head_sha, status, conclusion, created_at}'
   ```

   Go on only when the run for that commit is `completed` with
   `success`. While it runs, end the turn and look again later, without
   sleeping in a loop. When "Check" is red there is no image: fix the
   failure, do not deploy.
2. **Ask the user.** An update restarts the container and readers see
   it. Ask first, with the commit and what it brings in one sentence.
3. **Update.** Hostinger connector, `execute-write` with
   `vps_docker_update`, `virtualMachineId: <id>`,
   `projectName: okf-bundle-viewer`. It pulls `latest` and recreates the
   containers, and the data directory stays. Never use `vps_docker_create`
   or `vps_docker_delete` for an update: they replace or delete the
   project with its environment.
4. **Check.**
   - `vps_docker_containers` (execute-read): `okf-bundle-viewer` and
     `okf-bundle-viewer-backup` run, and `data-owner` shows "Exited (0)",
     which is right.
   - `vps_docker_logs`: no stack trace after the start, the index was
     built.
   - The pages: a cloud container may not reach the domain of the
     viewer. Open `/`, `/welcome` and a changed page in a browser the
     session has, or ask the user. `/status` (admin only) shows the
     commit and the build time.
5. **Report and record.** Tell the user which commit runs since when, in
   their time zone, and note the state of the VPS in the project memory,
   not in this repository.

## Going back

Set `OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:<short-commit>` in the
environment of the project and update again (`running/updates.md`). That
changes the environment of the project: only with the user's explicit go.

## Never

- Restart, delete or change the environment without the user's go.
- Write a token or the content of `.env` or `sources.env` into the chat,
  the repository or a log.
- Write the domain, an IP address, the id of the machine or a path of the
  VPS into the repository. It uses `<subdomain>.<domain>`.
