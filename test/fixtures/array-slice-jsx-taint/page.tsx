import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "slice";
  const other = { slice: () => "public" };
  const stored = [<span>{value}</span>];
  return <>
    <Client
      slice={[<span>{value}</span>].slice()}
      start={[<span>public</span>, <span>{value}</span>].slice(1)}
      end={[<span>{value}</span>, <span>public</span>].slice(0, 1)}
      negative={[<span>public</span>, <span>{value}</span>].slice(-1)}
      conservative={[<span>{value}</span>].slice(1, 1)}
      bracket={[<span>{value}</span>]["slice"]()}
      parenthesized={(([<span>{value}</span>])["slice"])()}
      later={[<span>public</span>, <span>{value}</span>].slice()}
      nested={[{ slot: [<span>{value}</span>] }].slice()}
      spread={[...[<span>{value}</span>]].slice()}
      nestedCall={Array.from([<span>{value}</span>].slice())}
      attribute={<div title={[<span>{value}</span>].slice()} />}
      scalar={[value].slice()}
      multiple={[<span>{value}{process.env.PRIVATE_OTHER}{process.env.PRIVATE_THIRD}{process.env.PRIVATE_FOURTH}</span>].slice()}
      clean={[<span>public</span>].slice()}
      empty={[].slice()}
      holes={[, ,].slice()}
      callback={[() => <span>{value}</span>].slice()}
      functionValue={[function () { return <span>{value}</span>; }].slice()}
      discarded={[(<span>{value}</span>, <span>public</span>)].slice()}
      ignoredStart={[].slice(<span>{value}</span>)}
      ignoredEnd={[<span>public</span>].slice(0, <span>{value}</span>)}
      extraArgument={[<span>public</span>].slice(0, 1, <span>{value}</span>)}
      dynamic={[<span>{value}</span>][method]()}
      concatenated={[<span>{value}</span>]["sl" + "ice"]()}
      other={other.slice(<span>{value}</span>)}
      identifier={stored.slice()}
      chained={[<span>{value}</span>].slice().slice()}
    />
    <Client {...{ slots: [<span>{value}</span>].slice() }} />
    <Client>{[<span>{value}</span>].slice()}</Client>
  </>;
}
