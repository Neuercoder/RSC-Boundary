import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const items = ["public"];
  const method = "from";
  const render = () => <span>{value}</span>;
  const other = { from: (_items: unknown, _callback: unknown) => "public" };
  return <>
    <Client
      concise={Array.from(items, () => <span>{value}</span>)}
      bracket={Array["from"](items, () => <span>{value}</span>)}
      parenthesized={(Array['from'])(items, (() => <span>{value}</span>))}
      block={Array.from(items, function () { return <span>{value}</span>; })}
      branch={Array.from(items, () => { if (Math.random()) return <span>public</span>; return <span>{value}</span>; })}
      nested={Array.from(items, () => ({ slot: [<span>{value}</span>] }))}
      nestedCall={Array.from(items, () => items.map(() => <span>{value}</span>))}
      attribute={<div title={Array.from(items, () => <span>{value}</span>)} />}
      thisArg={Array.from(items, () => <span>{value}</span>, {})}
      scalar={Array.from(items, () => value)}
      clean={Array.from(items, () => <span>public</span>)}
      named={Array.from(items, render)}
      asyncResult={Array.from(items, async () => <span>{value}</span>)}
      generator={Array.from(items, function* () { return <span>{value}</span>; })}
      discarded={Array.from(items, () => { <span>{value}</span>; return <span>public</span>; })}
      nestedFunction={Array.from(items, () => { const unused = () => <span>{value}</span>; return <span>public</span>; })}
      ignored={Array.from(items, () => (<span>{value}</span>, <span>public</span>))}
      dynamic={Array[method](items, () => <span>{value}</span>)}
      concatenated={Array["fr" + "om"](items, () => <span>{value}</span>)}
      other={other.from(items, () => <span>{value}</span>)}
      wrongPosition={Array.from(() => <span>{value}</span>)}
      missingMapper={Array.from(items)}
      missingArgs={Array.from()}
    />
    <Client {...{ slots: Array.from(items, () => <span>{value}</span>) }} />
    <Client>{Array.from(items, () => <span>{value}</span>)}</Client>
  </>;
}
