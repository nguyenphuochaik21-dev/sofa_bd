import '@testing-library/jest-dom/vitest';

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}

if (!URL.createObjectURL) {
  URL.createObjectURL = () => 'blob:mock-preview-url';
}

if (!URL.revokeObjectURL) {
  URL.revokeObjectURL = () => {};
}
