import { storyChapters } from '../../data/storyData';
import { StoryChapter } from './StoryChapter';
import { StoryInterlude } from './StoryInterlude';
import { StoryPhotoGrid } from './StoryPhotoGrid';

export const StoryContent = () => {
  return (
    <>
      <StoryChapter chapter={storyChapters[0]} />
      <StoryInterlude />
      <StoryChapter chapter={storyChapters[1]} />
      <StoryPhotoGrid />
    </>
  );
};
