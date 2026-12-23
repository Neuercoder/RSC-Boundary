import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "filter";
  const stored = [<span>{value}</span>];
  const custom = { filter: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>, "public"].filter(() => true)}
      bracket={[<span>{value}</span>]["filter"](() => true)}
      parenthesized={(([<span>{value}</span>])["filter"])(() => true)}
      nested={[[{ content: <span>{value}</span> }]].filter(Boolean)}
      spread={[...[<span>{value}</span>]].filter(Boolean)}
      nestedCall={[[1].map(() => <span>{value}</span>)].filter(Boolean)}
      attribute={[<div data-value={value} />].filter(Boolean)}
      conservative={[<span>{value}</span>].filter(() => false)}
      holes={[, <span>{value}</span>].filter(Boolean)}
      multiple={[<span>{value}</span>, <b>{value}</b>].filter(Boolean)}
      scalar={[value].filter(Boolean)}
    />
    <Client {...{ content: [<span>{value}</span>].filter(Boolean) }} />
    <Client>{[<span>{value}</span>].filter(Boolean)}</Client>
    <Client
      clean={["public", <span>safe</span>].filter(Boolean)}
      empty={[].filter(() => <span>{value}</span>)}
      sparse={[, ,].filter(Boolean)}
      predicateOnly={["public"].filter(() => <span>{value}</span>)}
      thisOnly={["public"].filter(Boolean, <span>{value}</span>)}
      extraOnly={["public"].filter(Boolean, null, <span>{value}</span>)}
      spreadOnly={["public"].filter(...[() => <span>{value}</span>])}
      storedFunction={[() => <span>{value}</span>].filter(Boolean)}
      nestedFunction={[[() => <span>{value}</span>]].filter(Boolean)}
      discarded={[(<span>{value}</span>, "public")].filter(Boolean)}
      identifier={stored.filter(Boolean)}
      custom={custom.filter(<span>{value}</span>)}
      dynamic={[<span>{value}</span>][method](Boolean)}
      template={[<span>{value}</span>][`filter`](Boolean)}
      computed={[<span>{value}</span>]["fil" + "ter"](Boolean)}
      chained={[<span>{value}</span>].filter(Boolean).filter(Boolean)}
    />
  </>;
}
