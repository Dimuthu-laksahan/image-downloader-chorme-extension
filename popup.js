const folderInput = document.getElementById("folder");
const downloadBtn = document.getElementById("download");

// Load saved folder
chrome.storage.sync.get(["folder"], (data) => {
  if (data.folder) folderInput.value = data.folder;
});

// Save folder name
folderInput.addEventListener("input", () => {
  chrome.storage.sync.set({ folder: folderInput.value });
});

// Download button
downloadBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "download" });
});
