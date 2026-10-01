// Translator comments open as native popovers, which already close on a click
// outside them or on Escape. This also closes one when it is clicked itself,
// except on a link inside it, so a click anywhere dismisses the comment.
document.addEventListener('click', function (event) {
  const popover = event.target.closest('.comment-popover');
  if (popover && !event.target.closest('a')) {
    popover.hidePopover();
  }
});
