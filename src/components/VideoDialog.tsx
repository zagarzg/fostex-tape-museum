"use client";

import { Modal } from "./Modal";

export interface PlayingVideo {
  id: string;
  model: string;
}

/** Plays a machine's video over the page. Closing removes the player, which stops the sound. */
export function VideoDialog({ video, onClose }: { video: PlayingVideo | null; onClose: () => void }) {
  return (
    <Modal
      open={!!video}
      title={video ? `${video.model} in action` : "Video"}
      className="modal-video"
      onClose={onClose}
      aside={
        video && (
          <a className="link shrink-0 text-sm !text-ink-2 hover:!text-amber-2" href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">
            Open on YouTube
          </a>
        )
      }
    >
      {video && (
        <iframe
          className="block aspect-video w-full rounded-lg bg-black"
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
          title={`Fostex ${video.model} video`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </Modal>
  );
}
