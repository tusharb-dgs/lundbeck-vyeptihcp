async function getBlocks() {
  const response = await fetch(
    'https://main--lundbeck-vyeptihcp--tusharb-dgs.aem.page/docs/library/blocks.json',
  );

  if (!response.ok) {
    throw new Error('Unable to load blocks library');
  }

  const json = await response.json();
  return json.data || [];
}

export default async function decorate(block) {
  const pageheader = document.querySelector('header');
  if (pageheader) {
    pageheader.remove();
  }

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

    const heading = document.createElement('h2');
    heading.textContent = 'Select a block from the list';

    const iframe = document.createElement('iframe');
    iframe.title = 'Block Documentation';
    iframe.loading = 'lazy';
    iframe.width = '100%';
    iframe.height = '800';
    iframe.style.border = '1px solid #ddd';
    iframe.style.borderRadius = '8px';
    iframe.style.display = 'none';

    content.append(heading, iframe);

    blocksData.forEach((item) => {
      if (!item.path) return;

      const li = document.createElement('li');

      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.name;

      // button.addEventListener('click', () => {
      //   heading.textContent = item.name;

      //   iframe.src = `/${item.path.split('/').slice(5).join('/')}`;
      //   iframe.title = item.name;
      //   iframe.style.display = 'block';

      //   toc.querySelectorAll('button').forEach((btn) => {
      //     btn.classList.remove('active');
      //   });

      //   button.classList.add('active');
      // });
      button.addEventListener('click', () => {
  heading.textContent = item.name;

  iframe.onload = () => {
    try {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

      const header = iframeDoc.querySelector('header');
      if (header) {
        header.remove();
      }
    } catch (e) {
      console.warn('Unable to modify iframe content', e);
    }
  };

  iframe.src = `/${item.path.split('/').slice(5).join('/')}`;
  iframe.title = item.name;
  iframe.style.display = 'block';

  toc.querySelectorAll('button').forEach((btn) => {
    btn.classList.remove('active');
  });

  button.classList.add('active');
});


      li.appendChild(button);
      list.appendChild(li);
    });

    block.innerHTML = '';
    block.append(toc, content);
  } catch (error) {
    console.error(error);
    block.innerHTML = '<p>Unable to load documentation.</p>';
  }
}