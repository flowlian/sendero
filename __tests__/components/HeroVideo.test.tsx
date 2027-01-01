import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import HeroVideo from '@/components/HeroVideo';

describe('HeroVideo', () => {
  const original = window.IntersectionObserver;
  beforeAll(() => {
    window.IntersectionObserver = class {
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    // A phone in low power mode: the video loads, but play() is refused
    jest.spyOn(window.HTMLMediaElement.prototype, 'play').mockRejectedValue(new Error('NotAllowedError'));
  });
  afterAll(() => {
    window.IntersectionObserver = original;
    jest.restoreAllMocks();
  });

  it('stays hidden over the still image until it really plays', () => {
    const { container } = render(<HeroVideo />);
    const video = container.querySelector('video') as HTMLVideoElement;
    fireEvent.canPlay(video);
    expect(video).toHaveClass('opacity-0');
    fireEvent.playing(video);
    expect(video).toHaveClass('opacity-100');
  });
});
