import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const items = ["public"];
  const method = "map";
  const render = () => <span>{value}</span>;
  return <>
    <Client
      mapped={items["map"](() => <span>{value}</span>)}
      flattened={items['flatMap'](function () { return [<span>{value}</span>]; })}
      parenthesized={(items["map"])((() => <span>{value}</span>))}
      branch={items["map"](() => { if (Math.random()) return <span>{value}</span>; return <span>public</span>; })}
      nested={items["map"](() => ({ slot: items["flatMap"](() => [<span>{value}</span>]) }))}
      attribute={<div title={items["map"](() => <span>{value}</span>)} />}
      clean={items["map"](() => <span>public</span>)}
      dynamic={items[method](() => <span>{value}</span>)}
      concatenated={items["m" + "ap"](() => <span>{value}</span>)}
      filter={items["filter"](() => <span>{value}</span>)}
      named={items["map"](render)}
      asyncResult={items["map"](async () => <span>{value}</span>)}
      generator={items["map"](function* () { return <span>{value}</span>; })}
      discarded={items["map"](() => { <span>{value}</span>; return <span>public</span>; })}
      nestedFunction={items["map"](() => { const unused = () => <span>{value}</span>; return <span>public</span>; })}
      ignored={items["map"](() => (<span>{value}</span>, <span>public</span>))}
    />
    <Client {...{ slots: items["map"](() => <span>{value}</span>) }} />
    <Client>{items["flatMap"](() => [<span>{value}</span>])}</Client>
  </>;
}
