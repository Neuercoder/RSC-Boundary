import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const method = "pop";
  const stored = [<span>{value}</span>];
  const custom = { pop: () => "public" };
  return <>
    <Client
      receiver={[<span>{value}</span>, "public"].pop()}
      bracket={[<span>{value}</span>]["pop"]()}
      parenthesized={(([<span>{value}</span>])["pop"])()}
      nested={[[{ content: <span>{value}</span> }]].pop()}
      spread={[...[<span>{value}</span>]].pop()}
      nestedCall={[[1].map(() => <span>{value}</span>)].pop()}
      attribute={[<div data-value={value} />].pop()}
      conservative={[<span>{value}</span>, "public"].pop()}
      holes={[, <span>{value}</span>].pop()}
      multiple={[<span>{value}</span>, <b>{value}</b>].pop()}
      scalar={[value].pop()}
    />
    <Client {...{ content: [<span>{value}</span>].pop() }} />
    <Client>{[<span>{value}</span>].pop()}</Client>
    <Client
      clean={["public", <span>safe</span>].pop()}
      empty={[].pop(() => <span>{value}</span>)}
      sparse={[, ,].pop()}
      callbackOnly={["public"].pop(() => <span>{value}</span>)}
      argumentOnly={["public"].pop(<span>{value}</span>)}
      extraOnly={["public"].pop(Boolean, null, <span>{value}</span>)}
      spreadOnly={["public"].pop(...[() => <span>{value}</span>])}
      storedFunction={[() => <span>{value}</span>].pop()}
      nestedFunction={[[() => <span>{value}</span>]].pop()}
      discarded={[(<span>{value}</span>, "public")].pop()}
      identifier={stored.pop()}
      custom={custom.pop(<span>{value}</span>)}
      dynamic={[<span>{value}</span>][method]()}
      template={[<span>{value}</span>][`pop`]()}
      computed={[<span>{value}</span>]["p" + "op"]()}
      chained={[<span>{value}</span>].pop().pop()}
    />
  </>;
}
