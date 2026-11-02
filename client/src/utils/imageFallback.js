/**
 * AETHER//SWAP Resilient Image Fallback Utilities
 * Provides offline-safe SVG data URIs so that broken external image links
 * never display an ugly browser error or broken placeholder icon.
 */

export const FALLBACK_IMAGE = `data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20600%20800%22%20width%3D%22600%22%20height%3D%22800%22%3E%3Crect%20width%3D%22600%22%20height%3D%22800%22%20fill%3D%22%2312121c%22%2F%3E%3Cdefs%3E%3Cpattern%20id%3D%22grid%22%20width%3D%2230%22%20height%3D%2230%22%20patternUnits%3D%22userSpaceOnUse%22%3E%3Cpath%20d%3D%22M%2030%200%20L%200%200%200%2030%22%20fill%3D%22none%22%20stroke%3D%22%23ffffff%22%20stroke-width%3D%220.5%22%20stroke-opacity%3D%220.06%22%2F%3E%3C%2Fpattern%3E%3C%2Fdefs%3E%3Crect%20width%3D%22600%22%20height%3D%22800%22%20fill%3D%22url(%23grid)%22%2F%3E%3Cg%20stroke%3D%22%23c8ff00%22%20stroke-width%3D%223.5%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%20fill%3D%22none%22%3E%3Cpath%20d%3D%22M300%20280%20C280%20280%20265%20265%20265%20245%20C265%20225%20280%20210%20300%20210%20C320%20210%20335%20225%20335%20245%20C335%20265%20320%20280%20300%20280%20Z%22%2F%3E%3Cpath%20d%3D%22M300%20280%20L180%20360%20C170%20367%20170%20380%20180%20385%20L420%20385%20C430%20380%20430%20367%20420%20360%20Z%22%2F%3E%3Cpath%20d%3D%22M210%20385%20L210%20530%20L390%20530%20L390%20385%22%20stroke-opacity%3D%220.5%22%2F%3E%3C%2Fg%3E%3Ctext%20x%3D%2250%25%22%20y%3D%22600%22%20text-anchor%3D%22middle%22%20fill%3D%22%23c8ff00%22%20font-family%3D%22monospace%22%20font-size%3D%2216%22%20font-weight%3D%22bold%22%20letter-spacing%3D%224%22%3EAETHER%20%2F%2F%20ARCHIVE%3C%2Ftext%3E%3Ctext%20x%3D%2250%25%22%20y%3D%22630%22%20text-anchor%3D%22middle%22%20fill%3D%22%2371717a%22%20font-family%3D%22monospace%22%20font-size%3D%2211%22%20letter-spacing%3D%222%22%3EPIECE%20VERIFIED%20%C2%B7%20SWAP%20GRID%3C%2Ftext%3E%3C%2Fsvg%3E`;

export const FALLBACK_AVATAR = `data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20200%22%20width%3D%22200%22%20height%3D%22200%22%3E%3Crect%20width%3D%22200%22%20height%3D%22200%22%20fill%3D%22%231a1a28%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2280%22%20r%3D%2240%22%20fill%3D%22none%22%20stroke%3D%22%23c8ff00%22%20stroke-width%3D%224%22%2F%3E%3Cpath%20d%3D%22M40%20170%20C40%20130%2070%20120%20100%20120%20C130%20120%20160%20130%20160%20170%22%20fill%3D%22none%22%20stroke%3D%22%23c8ff00%22%20stroke-width%3D%224%22%2F%3E%3C%2Fsvg%3E`;

export const handleImageError = (e, fallback = FALLBACK_IMAGE) => {
  if (e && e.currentTarget && e.currentTarget.src !== fallback) {
    e.currentTarget.onerror = null;
    e.currentTarget.src = fallback;
  }
};

export const handleAvatarError = (e) => {
  handleImageError(e, FALLBACK_AVATAR);
};

