async function getBlocks() {
  const response = await fetch('https://main--lundbeck-vyeptihcp--tusharb-dgs.aem.page/docs/library/blocks.json');

  if (!response.ok) {
    throw new Error('Unable to load blocks library');
  }

  const json = await response.json();

  return json.data || [];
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

    blocksData.forEach((item) => {
      if (!item.path) return;

      const slug = item.name
        .toLowerCase()
        .replace(/\s+/g, '-');

      const li = document.createElement('li');
      li.innerHTML = `<a href="#${em.name}</a>`;
      list.appendChild(li);

      const section = document.createElement('section');
      section.id = slug;
      section.className = 'authoring-guide-section';

      const iframe = document.createElement('iframe');
      iframe.src = item.path;
      iframe.title = item.name;
      iframe.loading = 'lazy';
      iframe.width = '100%';
      iframe.height = '800';
      iframe.style.border = '1px solid #ddd';
      iframe.style.borderRadius = '8px';

      section.innerHTML = `<h2>${item.name}</h2>`;
      section.appendChild(iframe);

      content.appendChild(section);
    });

    block.innerHTML = '';
    block.append(toc, content);
  } catch (error) {
    console.error(error);
    block.innerHTML = '<p>Unable to load documentation.</p>';
  }
}
