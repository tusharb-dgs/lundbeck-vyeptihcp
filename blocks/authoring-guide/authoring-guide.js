function extractUrl(htmlString) {
  const doc = new DOMParser().parseFromString(htmlString, 'text/html');
  return doc.querySelector('a')?.href;
}

async function getBlocks() {
  const response = await fetch('https://main--lundbeck-vyeptihcp--tusharb-dgs.aem.page/docs/library/blocks.json');

  if (!response.ok) {
    throw new Error('Unable to load blocks library');
  }

  const json = await response.json();

  return json.data || [];
}

async function getBlockDocumentation(url) {
  const response = await fetch(`${url}`);

  if (!response.ok) {
    return '';
  }

  return response.text();
}

export default async function decorate(block) {
  
  block.innerHTML = '<p>Loading authoring guide...</p>';

  try {
    const blocksData = await getBlocks();

    const toc = document.createElement('div');
    toc.className = 'authoring-guide-toc';

    const content = document.createElement('div');
    content.className = 'authoring-guide-content';

    toc.innerHTML = `
      <h2>Available Blocks</h2>
      <ul></ul>
    `;

    const list = toc.querySelector('ul');

    for (const item of blocksData) {
      console.log('Processing block:', item.name, item.path);
      const url = item.path;

      if (!url) continue;

      const slug = item.name
        .toLowerCase()
        .replace(/\s+/g, '-');

      const li = document.createElement('li');

      li.innerHTML = `
        #${slug}
          ${item.name}
        </a>
      `;

      list.appendChild(li);

      const html = await getBlockDocumentation(url);

      const section = document.createElement('section');

      section.id = slug;
      section.className = 'authoring-guide-section';

      section.innerHTML = `
        <h2>${item.name}</h2>
        <iframe

          src="/${item.path.split('/').slice(5).join('/')}"

          title="${item.name}"

          loading="lazy"

          width="100%"

          height="800"

          style="border:1px solid #ddd;border-radius:8px;">

        </iframe>
      `;

      content.appendChild(section);
    }

    block.innerHTML = '';
    block.append(toc, content);
  } catch (error) {
    console.error(error);

    block.innerHTML = `
      <p>Unable to load documentation.</p>
    `;
  }
}