const IMAGE_REGEX = /\.(jpg|jpeg|png|webp|gif|bmp|avif|tiff|tif)$/i;

const IMAGE_HOSTS = [
  "fbcdn.net",
  "cdninstagram.com",
  "googleusercontent.com",
  "ggpht.com",
  "cloudfront.net",
  "akamai",
  "imgur.com",
  "ragalahari.com"
];

function isImageUrl(url) {
  try {
    const u = new URL(url);

    // 1️⃣ Check pathname extension
    if (IMAGE_REGEX.test(u.pathname)) return true;

    // 2️⃣ Check known image CDNs
    if (IMAGE_HOSTS.some(host => u.hostname.includes(host))) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

// Download on button click
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "download") {
    // Query all open tabs to find image URLs
    chrome.tabs.query({}, (tabs) => {
      const imageUrls = tabs
        .filter(tab => tab.url && isImageUrl(tab.url))
        .map(tab => tab.url);

      if (imageUrls.length === 0) {
        console.log("No image tabs found");
        return;
      }

      chrome.storage.sync.get(["folder"], (data) => {
        const folder = data.folder || "SavedImages";

        imageUrls.forEach((url) => {
          let filename;

          try {
            const u = new URL(url);
            filename = u.pathname.split("/").pop();

            // If filename has no extension → force jpg
            if (!IMAGE_REGEX.test(filename)) {
              filename += ".jpg";
            }
          } catch {
            return;
          }

          chrome.downloads.download({
            url,
            filename: `${folder}/${filename}`,
            conflictAction: "uniquify",
            saveAs: false
          });
        });
      });
    });
  }
});
