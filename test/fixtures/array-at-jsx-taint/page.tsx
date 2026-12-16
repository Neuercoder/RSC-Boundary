import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "at";
  const other = { at: () => "public" };
  const stored = [<span>{value}</span>];
  return <>
    <Client
      at={[<span>{value}</span>].at()}
      positive={[<span>public</span>, <span>{value}</span>].at(1)}
      zero={[<span>{value}</span>, <span>public</span>].at(0)}
      negative={[<span>public</span>, <span>{value}</span>].at(-1)}
      conservative={[<span>{value}</span>].at(99)}
      bracket={[<span>{value}</span>]["at"]()}
      parenthesized={(([<span>{value}</span>])["at"])()}
      later={[<span>public</span>, <span>{value}</span>].at()}
      nested={[{ slot: [<span>{value}</span>] }].at()}
      spread={[...[<span>{value}</span>]].at()}
      nestedCall={Array.from([<span>{value}</span>].at())}
      attribute={<div title={[<span>{value}</span>].at()} />}
      scalar={[value].at()}
      multiple={[<span>{value}{process.env.PRIVATE_OTHER}{process.env.PRIVATE_THIRD}{process.env.PRIVATE_FOURTH}</span>].at()}
      clean={[<span>public</span>].at()}
      empty={[].at()}
      holes={[, ,].at()}
      callback={[() => <span>{value}</span>].at()}
      functionValue={[function () { return <span>{value}</span>; }].at()}
      discarded={[(<span>{value}</span>, <span>public</span>)].at()}
      ignoredIndex={[].at(<span>{value}</span>)}
      ignoredExtra={[<span>public</span>].at(0, <span>{value}</span>)}
      extraArgument={[<span>public</span>].at(0, 1, <span>{value}</span>)}
      dynamic={[<span>{value}</span>][method]()}
      concatenated={[<span>{value}</span>]["a" + "t"]()}
      other={other.at(<span>{value}</span>)}
      identifier={stored.at()}
      chained={[<span>{value}</span>].at().at()}
    />
    <Client {...{ slots: [<span>{value}</span>].at() }} />
    <Client>{[<span>{value}</span>].at()}</Client>
  </>;
}
