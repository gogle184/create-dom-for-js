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
const element = React.createElement('h1', { title: 'My Component' }, 'My Component');
// const element = {
//   type: 'h1',
//   props: {
//     title: 'foo',
//     children: 'Hello'
//   }
// }
const container = document.getElementById('root');
// ReactDOM.render(element, container);

const node = document.createElement(element.type);
node['title'] = element.props.title;

const text = document.createTextNode('');
text['nodeValue'] = element.props.children;

node.appendChild(text);
container.appendChild(node);