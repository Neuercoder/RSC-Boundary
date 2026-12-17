import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "find";
  const other = { find: () => "public" };
  const stored = [<span>{value}</span>];
  return <>
    <Client
      find={[<span>{value}</span>].find(() => true)}
      conservative={[<span>{value}</span>].find(() => false)}
      missingPredicate={[<span>{value}</span>].find()}
      bracket={[<span>{value}</span>]["find"](() => true)}
      parenthesized={(([<span>{value}</span>])["find"])(() => true)}
      later={[<span>public</span>, <span>{value}</span>].find(() => true)}
      nested={[{ slot: [<span>{value}</span>] }].find(() => true)}
      spread={[...[<span>{value}</span>]].find(() => true)}
      nestedCall={Array.of([<span>{value}</span>].find(() => true))}
      attribute={<div title={[<span>{value}</span>].find(() => true)} />}
      scalar={[value].find(() => true)}
      multiple={[<span>{value}{process.env.PRIVATE_OTHER}{process.env.PRIVATE_THIRD}{process.env.PRIVATE_FOURTH}</span>].find(() => true)}
      clean={[<span>public</span>].find(() => true)}
      empty={[].find(() => true)}
      holes={[, ,].find(() => true)}
      callback={[() => <span>{value}</span>].find(() => true)}
      functionValue={[function () { return <span>{value}</span>; }].find(() => true)}
      discarded={[(<span>{value}</span>, <span>public</span>)].find(() => true)}
      predicate={[<span>public</span>].find(() => <span>{value}</span>)}
      thisArg={[<span>public</span>].find(() => true, <span>{value}</span>)}
      extraArgument={[<span>public</span>].find(() => true, null, <span>{value}</span>)}
      dynamic={[<span>{value}</span>][method](() => true)}
      concatenated={[<span>{value}</span>]["fi" + "nd"](() => true)}
      other={other.find(<span>{value}</span>)}
      identifier={stored.find(() => true)}
      chained={[<span>{value}</span>].find(() => true).find(() => true)}
      findIndex={[<span>{value}</span>].findIndex(() => true)}
      findLastIndex={[<span>{value}</span>].findLastIndex(() => true)}
    />
    <Client {...{ slots: [<span>{value}</span>].find(() => true) }} />
    <Client>{[<span>{value}</span>].find(() => true)}</Client>
  </>;
}
