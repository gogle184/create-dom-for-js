// function MyComponent() {
//   return <h1 title="My Component">My Component</h1>
// }

// const container = document.getElementById('root');
// ReactDOM.render(<MyComponent />, container);

function createElement(type, props, ...children) {
  return {
    type,
    props:{
      ...props,
      children: children.map((child) => typeof child === 'object' ? child : createTextElement(child))
    }
  }
}

function createTextElement(text) {
  return {
    type: 'TEXT_ELEMENT',
    props: {
      nodeValue: text,
      children: []
    }
  }
}

function createDom(fiber) {
  const dom = fiber.type === 'TEXT_ELEMENT' ? document.createTextNode(fiber.props.nodeValue) : document.createElement(fiber.type);

  Object.keys(fiber.props).filter(key => key !== 'children')
  .forEach(name => {
    dom[name] = fiber.props[name];
  });

  return dom;
}

function commitRoot() {
  commitWork(wipRoot.child);
  wipRoot = null;
}

function commitWork(fiber) {
  if(!fiber) return;
  const domParent = fiber.parent.dom;
  domParent.appendChild(fiber.dom);
  commitWork(fiber.child);
  commitWork(fiber.sibling);
}

function render(element, container) {
  wipRoot = {
    dom: container,
    props: {
      children: [element]
    }
  }
  nextUnitOfWork = wipRoot;
}

// こんなのが最初に入るイメージ。nextUnitWork
// {
//   dom: <root></root>,
//   props: {
//     children: [
//       {
//         type: 'h1',
//         props: {
//           title: 'foo',
//           children: [
//             {
//               type: 'TEXT_ELEMENT',
//               props: {
//                 nodeValue: 'Hello, world!',
//                 children: []
//               }
//             }
//           ]
//         }
//       }
//     ]
//   }
// }

let nextUnitOfWork = null;
let wipRoot = null;

function workLoop(deadline) {
  let shouldYield = false;
  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }
  requestIdleCallback(workLoop);

  if(!nextUnitOfWork && wipRoot) {
    commitRoot();
  }
}

function performUnitOfWork(fiber) {
  //Domを生成
  if (!fiber.dom) {
    fiber.dom = createDom(fiber);
  }

  //fiberノードを作成
  const elements = fiber.props.children;
  let index = 0;
  let prevSibling = null;

  while(index < elements.length) {
    const element = elements[index];
    const newFiber = {
      type: element.type,
      props:element.props,
      parent: fiber,
      dom: null
    }

    if(index === 0) {
      fiber.child = newFiber;
    } else {
      prevSibling.sibling = newFiber;
    }
    prevSibling = newFiber;
    index++;
  }

  // 次の作業単位を取得
  if(fiber.child) {
    return fiber.child;
  }
  let nextFiber = fiber;
  while(nextFiber) {
    if(nextFiber.sibling) {
      return nextFiber.sibling;
    }
    nextFiber = nextFiber.parent;
  }
  return null;
}

requestIdleCallback(workLoop);

const MyReact = {
  createElement,
  render
}

export { MyReact };


// const element = createElement('h1', { title: 'My Component' }, 'My Component');
// console.log(element);

// const container = document.getElementById('root');

// const node = document.createElement(element.type);
// node['title'] = element.props.title;

// const text = document.createTextNode('');
// text['nodeValue'] = element.props.children;

// node.appendChild(text);
// container.appendChild(node);
// ReactDOM.render(element, container);
