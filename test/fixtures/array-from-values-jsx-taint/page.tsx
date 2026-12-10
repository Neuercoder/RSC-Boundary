import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "from";
  const other = { from: (..._items: unknown[]) => "public" };
  return <>
    <Client
      direct={Array.from([<span>{value}</span>])}
      bracket={Array["from"]([<span>{value}</span>])}
      parenthesized={(Array['from'])([<span>{value}</span>])}
      later={Array.from([<span>public</span>, <span>{value}</span>])}
      nested={Array.from([{ slot: [<span>{value}</span>] }])}
      spread={Array.from([...Array.of(<span>{value}</span>)])}
      nestedCall={Array.from(["public"].map(() => <span>{value}</span>))}
      mapper={Array.from(["public"], () => Array.from([<span>{value}</span>]))}
      attribute={<div title={Array.from([<span>{value}</span>])} />}
      scalar={Array.from([value])}
      multiple={Array.from([<span>{value}</span>, <span>{process.env.PRIVATE_OTHER}</span>])}
      clean={Array.from([<span>public</span>])}
      empty={Array.from([])}
      callback={Array.from([() => <span>{value}</span>])}
      functionValue={Array.from([function () { return <span>{value}</span>; }])}
      discarded={Array.from([(<span>{value}</span>, <span>public</span>)])}
      mappedAway={Array.from([<span>{value}</span>], () => <span>public</span>)}
      spreadArguments={Array.from(...[[<span>{value}</span>], () => <span>public</span>])}
      dynamic={Array[method]([<span>{value}</span>])}
      concatenated={Array["fr" + "om"]([<span>{value}</span>])}
      other={other.from([<span>{value}</span>])}
      otherBracket={other["from"]([<span>{value}</span>])}
    />
    <Client {...{ slots: Array.from([<span>{value}</span>]) }} />
    <Client>{Array.from([<span>{value}</span>])}</Client>
  </>;
}
