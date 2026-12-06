import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const items = ["public"];
  const flag = Math.random() > 0.5;
  const render = () => <span>{value}</span>;
  return <>
    <Client
      concise={items.map(() => <span>{value}</span>)}
      parenthesized={items.map((() => <span>{value}</span>))}
      parenthesizedFlat={items.flatMap((function () { return [<span>{value}</span>]; }))}
      parameter={items.map((label) => <span title={label}>{value}</span>)}
      block={items.map(() => { return <span>{value}</span>; })}
      expression={items.map(function () { return <span>{value}</span>; })}
      branch={items.map(() => { if (flag) return <span>{value}</span>; return <span>public</span>; })}
      flat={items.flatMap(() => [<span>{value}</span>])}
      nested={items.map(() => ({ slot: [<span>{value}</span>] }))}
      nestedCall={items.map(() => items.flatMap(() => [<span>{value}</span>]))}
      wrapped={(items.map(() => <span>{value}</span>) as unknown)!}
      attribute={<div title={items.map(() => <span>{value}</span>)} />}
      scalar={items.map(() => value)}
      clean={items.map(() => <span>public</span>)}
      callback={render}
      named={items.map(render)}
      forEach={items.forEach(() => <span>{value}</span>)}
      filter={items.filter(() => <span>{value}</span>)}
      reduce={items.reduce(() => <span>{value}</span>, null)}
      discarded={items.map(() => { <span>{value}</span>; return <span>public</span>; })}
      nestedCallback={items.map(() => { const unused = () => <span>{value}</span>; return <span>public</span>; })}
      ignored={items.map(() => (<span>{value}</span>, <span>public</span>))}
      generator={items.map(function* () { return <span>{value}</span>; })}
      asyncResult={items.map(async () => <span>{value}</span>)}
    />
    <Client {...{ slots: items.map(() => <span>{value}</span>) }} />
    <Client>{items.flatMap(() => [<span>{value}</span>])}</Client>
  </>;
}
